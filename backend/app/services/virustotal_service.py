import requests
import time
import logging
from datetime import datetime
from flask import current_app

class VirusTotalService:
    """Service for VirusTotal API integration."""
    
    def __init__(self):
        self.api_key = None
        self.base_url = "https://www.virustotal.com/vtapi/v2"
    
    def _initialize(self):
        """Initialize VirusTotal service with API key."""
        if self.api_key is not None:
            return
        self.api_key = current_app.config.get('VIRUSTOTAL_API_KEY')
        if not self.api_key:
            logging.warning("VirusTotal API key not configured")
    
    def check_file_hash(self, file_hash):
        """
        Check file hash reputation in VirusTotal.
        
        Args:
            file_hash: File hash (MD5, SHA1, or SHA256)
            
        Returns:
            dict: VirusTotal scan results or None if error
        """
        self._initialize()
        if not self.api_key:
            logging.warning("VirusTotal API key not available")
            return None
        
        try:
            url = f"{self.base_url}/file/report"
            params = {
                'apikey': self.api_key,
                'resource': file_hash
            }
            
            response = requests.get(url, params=params, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            
            if data.get('response_code') == 1:
                # File found in VirusTotal database
                return {
                    'scan_id': data.get('scan_id'),
                    'scan_date': data.get('scan_date'),
                    'positives': data.get('positives', 0),
                    'total': data.get('total', 0),
                    'permalink': data.get('permalink'),
                    'malicious': self._count_by_category(data.get('scans', {}), 'malicious'),
                    'suspicious': self._count_by_category(data.get('scans', {}), 'suspicious'),
                    'undetected': self._count_by_category(data.get('scans', {}), 'undetected'),
                    'harmless': self._count_by_category(data.get('scans', {}), 'harmless'),
                    'scans': data.get('scans', {})
                }
            elif data.get('response_code') == 0:
                # File not found in VirusTotal database
                logging.info(f"File hash {file_hash} not found in VirusTotal")
                return None
            else:
                logging.error(f"VirusTotal API error: {data}")
                return None
                
        except requests.exceptions.RequestException as e:
            logging.error(f"VirusTotal API request failed: {e}")
            return None
        except Exception as e:
            logging.error(f"VirusTotal check failed: {e}")
            return None
    
    def submit_file(self, file_content, filename):
        """
        Submit file to VirusTotal for scanning.
        
        Args:
            file_content: File content as bytes
            filename: Original filename
            
        Returns:
            str: Scan ID if successful, None otherwise
        """
        if not self.api_key:
            logging.warning("VirusTotal API key not available")
            return None
        
        try:
            url = f"{self.base_url}/file/scan"
            files = {'file': (filename, file_content)}
            params = {'apikey': self.api_key}
            
            response = requests.post(url, files=files, params=params, timeout=60)
            response.raise_for_status()
            
            data = response.json()
            
            if data.get('response_code') == 1:
                return data.get('scan_id')
            else:
                logging.error(f"VirusTotal file submission failed: {data}")
                return None
                
        except requests.exceptions.RequestException as e:
            logging.error(f"VirusTotal file submission request failed: {e}")
            return None
        except Exception as e:
            logging.error(f"VirusTotal file submission failed: {e}")
            return None
    
    def get_scan_report(self, scan_id):
        """
        Get scan report by scan ID.
        
        Args:
            scan_id: VirusTotal scan ID
            
        Returns:
            dict: Scan report or None if not ready/error
        """
        if not self.api_key:
            return None
        
        try:
            url = f"{self.base_url}/file/report"
            params = {
                'apikey': self.api_key,
                'resource': scan_id
            }
            
            response = requests.get(url, params=params, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            
            if data.get('response_code') == 1:
                return {
                    'scan_id': data.get('scan_id'),
                    'scan_date': data.get('scan_date'),
                    'positives': data.get('positives', 0),
                    'total': data.get('total', 0),
                    'permalink': data.get('permalink'),
                    'malicious': self._count_by_category(data.get('scans', {}), 'malicious'),
                    'suspicious': self._count_by_category(data.get('scans', {}), 'suspicious'),
                    'undetected': self._count_by_category(data.get('scans', {}), 'undetected'),
                    'harmless': self._count_by_category(data.get('scans', {}), 'harmless'),
                    'scans': data.get('scans', {})
                }
            elif data.get('response_code') == -2:
                # Scan still in progress
                return {'status': 'scanning'}
            else:
                return None
                
        except Exception as e:
            logging.error(f"Failed to get VirusTotal scan report: {e}")
            return None
    
    def _count_by_category(self, scans, category):
        """
        Count scan results by category.
        
        Args:
            scans: Dictionary of scan results
            category: Category to count ('malicious', 'suspicious', etc.)
            
        Returns:
            int: Count of results in category
        """
        count = 0
        for engine, result in scans.items():
            if isinstance(result, dict):
                result_category = result.get('category', '').lower()
                if result_category == category:
                    count += 1
        return count
    
    def check_url(self, url):
        """
        Check URL reputation in VirusTotal.
        
        Args:
            url: URL to check
            
        Returns:
            dict: URL scan results or None if error
        """
        if not self.api_key:
            return None
        
        try:
            api_url = f"{self.base_url}/url/report"
            params = {
                'apikey': self.api_key,
                'resource': url
            }
            
            response = requests.get(api_url, params=params, timeout=30)
            response.raise_for_status()
            
            data = response.json()
            
            if data.get('response_code') == 1:
                return {
                    'scan_id': data.get('scan_id'),
                    'scan_date': data.get('scan_date'),
                    'positives': data.get('positives', 0),
                    'total': data.get('total', 0),
                    'permalink': data.get('permalink'),
                    'url': data.get('url'),
                    'scans': data.get('scans', {})
                }
            else:
                return None
                
        except Exception as e:
            logging.error(f"VirusTotal URL check failed: {e}")
            return None

# Global VirusTotal service instance
virustotal_service = VirusTotalService()