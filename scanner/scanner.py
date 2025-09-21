#!/usr/bin/env python3
"""
ClamAV Scanner Service

This service provides file scanning capabilities using ClamAV antivirus engine.
It can be run as a standalone service or integrated with the main application.
"""

import os
import sys
import time
import logging
import hashlib
import tempfile
import subprocess
from pathlib import Path
from typing import Dict, List, Optional, Tuple
import pyclamd

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

class ClamAVScanner:
    """ClamAV-based file scanning service."""
    
    def __init__(self, clamd_host='localhost', clamd_port=3310):
        """
        Initialize ClamAV scanner.
        
        Args:
            clamd_host: ClamAV daemon host
            clamd_port: ClamAV daemon port
        """
        self.clamd_host = clamd_host
        self.clamd_port = clamd_port
        self.clamd = None
        self.logger = self._setup_logging()
        
        # Try to connect to ClamAV daemon
        self._connect_clamd()
    
    def _setup_logging(self) -> logging.Logger:
        """Set up logging configuration."""
        logger = logging.getLogger('clamav_scanner')
        logger.setLevel(logging.INFO)
        
        if not logger.handlers:
            handler = logging.StreamHandler()
            formatter = logging.Formatter(
                '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
            )
            handler.setFormatter(formatter)
            logger.addHandler(handler)
        
        return logger
    
    def _connect_clamd(self) -> bool:
        """
        Connect to ClamAV daemon.
        
        Returns:
            bool: True if connection successful, False otherwise
        """
        try:
            self.clamd = pyclamd.ClamdNetworkSocket(
                host=self.clamd_host,
                port=self.clamd_port
            )
            
            # Test connection
            if self.clamd.ping():
                self.logger.info(f"Connected to ClamAV daemon at {self.clamd_host}:{self.clamd_port}")
                return True
            else:
                self.logger.error("Failed to ping ClamAV daemon")
                return False
                
        except Exception as e:
            self.logger.error(f"Failed to connect to ClamAV daemon: {e}")
            self.clamd = None
            return False
    
    def get_engine_info(self) -> Dict[str, str]:
        """
        Get ClamAV engine information.
        
        Returns:
            dict: Engine version and virus database information
        """
        if not self.clamd:
            return {
                'engine': 'ClamAV (disconnected)',
                'version': 'unknown',
                'database_version': 'unknown',
                'database_date': 'unknown'
            }
        
        try:
            version_info = self.clamd.version()
            stats = self.clamd.stats()
            
            return {
                'engine': 'ClamAV',
                'version': version_info.split('/')[0] if version_info else 'unknown',
                'database_version': version_info.split('/')[1] if '/' in version_info else 'unknown',
                'database_date': 'current',
                'stats': stats
            }
            
        except Exception as e:
            self.logger.error(f"Failed to get engine info: {e}")
            return {
                'engine': 'ClamAV (error)',
                'version': 'unknown',
                'database_version': 'unknown',
                'database_date': 'unknown'
            }
    
    def calculate_hashes(self, file_path: str) -> Dict[str, str]:
        """
        Calculate file hashes.
        
        Args:
            file_path: Path to file
            
        Returns:
            dict: MD5, SHA1, and SHA256 hashes
        """
        hashes = {'md5': '', 'sha1': '', 'sha256': ''}
        
        try:
            with open(file_path, 'rb') as f:
                content = f.read()
                
            hashes['md5'] = hashlib.md5(content).hexdigest()
            hashes['sha1'] = hashlib.sha1(content).hexdigest()
            hashes['sha256'] = hashlib.sha256(content).hexdigest()
            
        except Exception as e:
            self.logger.error(f"Failed to calculate hashes for {file_path}: {e}")
        
        return hashes
    
    def scan_file(self, file_path: str) -> Dict[str, any]:
        """
        Scan a file for malware.
        
        Args:
            file_path: Path to file to scan
            
        Returns:
            dict: Scan results including status, threats found, etc.
        """
        start_time = time.time()
        
        # Initialize result structure
        result = {
            'file_path': file_path,
            'file_size': 0,
            'scan_result': 'error',
            'threats_found': [],
            'scan_time_ms': 0,
            'engine_info': self.get_engine_info(),
            'hashes': {},
            'error_message': None
        }
        
        try:
            # Check if file exists
            if not os.path.exists(file_path):
                result['error_message'] = f"File not found: {file_path}"
                return result
            
            # Get file size
            result['file_size'] = os.path.getsize(file_path)
            
            # Calculate hashes
            result['hashes'] = self.calculate_hashes(file_path)
            
            # Perform ClamAV scan
            if self.clamd:
                scan_result = self.clamd.scan_file(file_path)
                
                if scan_result is None:
                    # File is clean
                    result['scan_result'] = 'clean'
                    result['threats_found'] = []
                    
                elif isinstance(scan_result, dict):
                    # Threats found
                    result['scan_result'] = 'infected'
                    for file_scanned, threat in scan_result.items():
                        if threat[0] == 'FOUND':
                            result['threats_found'].append(threat[1])
                
                else:
                    # Unexpected result format
                    result['scan_result'] = 'error'
                    result['error_message'] = f"Unexpected scan result format: {scan_result}"
            
            else:
                # Fallback to command-line scanning if daemon not available
                result = self._scan_with_command_line(file_path, result)
            
        except Exception as e:
            self.logger.error(f"Scan failed for {file_path}: {e}")
            result['scan_result'] = 'error'
            result['error_message'] = str(e)
        
        finally:
            result['scan_time_ms'] = int((time.time() - start_time) * 1000)
        
        return result
    
    def _scan_with_command_line(self, file_path: str, result: Dict) -> Dict:
        """
        Fallback scanning using command-line ClamAV.
        
        Args:
            file_path: Path to file to scan
            result: Result dictionary to update
            
        Returns:
            dict: Updated scan results
        """
        try:
            # Run clamscan command
            cmd = ['clamscan', '--no-summary', '--infected', file_path]
            process = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=300  # 5 minute timeout
            )
            
            if process.returncode == 0:
                # File is clean
                result['scan_result'] = 'clean'
                result['threats_found'] = []
                
            elif process.returncode == 1:
                # Threats found
                result['scan_result'] = 'infected'
                
                # Parse threats from output
                threats = []
                for line in process.stdout.split('\n'):
                    if 'FOUND' in line:
                        # Extract threat name
                        parts = line.split(':')
                        if len(parts) >= 2:
                            threat_name = parts[-1].strip().replace(' FOUND', '')
                            threats.append(threat_name)
                
                result['threats_found'] = threats
                
            else:
                # Error occurred
                result['scan_result'] = 'error'
                result['error_message'] = f"ClamAV scan failed: {process.stderr}"
            
        except subprocess.TimeoutExpired:
            result['scan_result'] = 'error'
            result['error_message'] = "Scan timeout exceeded"
            
        except Exception as e:
            result['scan_result'] = 'error'
            result['error_message'] = f"Command-line scan failed: {e}"
        
        return result
    
    def scan_buffer(self, file_content: bytes, filename: str = "buffer") -> Dict[str, any]:
        """
        Scan file content from memory buffer.
        
        Args:
            file_content: File content as bytes
            filename: Optional filename for reference
            
        Returns:
            dict: Scan results
        """
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False) as temp_file:
            temp_file.write(file_content)
            temp_path = temp_file.name
        
        try:
            # Scan temporary file
            result = self.scan_file(temp_path)
            result['original_filename'] = filename
            return result
            
        finally:
            # Clean up temporary file
            try:
                os.unlink(temp_path)
            except Exception:
                pass
    
    def update_virus_database(self) -> bool:
        """
        Update virus database using freshclam.
        
        Returns:
            bool: True if update successful, False otherwise
        """
        try:
            # Run freshclam to update database
            process = subprocess.run(
                ['freshclam'],
                capture_output=True,
                text=True,
                timeout=600  # 10 minute timeout
            )
            
            if process.returncode == 0:
                self.logger.info("Virus database updated successfully")
                return True
            else:
                self.logger.error(f"Database update failed: {process.stderr}")
                return False
                
        except subprocess.TimeoutExpired:
            self.logger.error("Database update timeout exceeded")
            return False
            
        except Exception as e:
            self.logger.error(f"Database update failed: {e}")
            return False

def main():
    """Main function for standalone operation."""
    import argparse
    
    parser = argparse.ArgumentParser(description='ClamAV Scanner Service')
    parser.add_argument('--file', '-f', help='File to scan')
    parser.add_argument('--host', default='localhost', help='ClamAV daemon host')
    parser.add_argument('--port', type=int, default=3310, help='ClamAV daemon port')
    parser.add_argument('--update', action='store_true', help='Update virus database')
    parser.add_argument('--info', action='store_true', help='Show engine information')
    
    args = parser.parse_args()
    
    # Initialize scanner
    scanner = ClamAVScanner(clamd_host=args.host, clamd_port=args.port)
    
    if args.update:
        # Update virus database
        success = scanner.update_virus_database()
        sys.exit(0 if success else 1)
    
    if args.info:
        # Show engine information
        info = scanner.get_engine_info()
        print(f"Engine: {info['engine']}")
        print(f"Version: {info['version']}")
        print(f"Database Version: {info['database_version']}")
        sys.exit(0)
    
    if args.file:
        # Scan specified file
        if not os.path.exists(args.file):
            print(f"Error: File not found: {args.file}")
            sys.exit(1)
        
        print(f"Scanning file: {args.file}")
        result = scanner.scan_file(args.file)
        
        print(f"Scan Result: {result['scan_result']}")
        print(f"File Size: {result['file_size']} bytes")
        print(f"Scan Time: {result['scan_time_ms']} ms")
        
        if result['threats_found']:
            print(f"Threats Found: {', '.join(result['threats_found'])}")
        
        if result['error_message']:
            print(f"Error: {result['error_message']}")
        
        # Exit with non-zero code if threats found or error occurred
        if result['scan_result'] in ['infected', 'error']:
            sys.exit(1)
    
    else:
        parser.print_help()

if __name__ == '__main__':
    main()