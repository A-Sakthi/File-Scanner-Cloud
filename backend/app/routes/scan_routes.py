from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
import hashlib
import os
import time
import logging
from datetime import datetime

from app import db
from app.models.scan_models import ScanRecord, ScanStatus, ScanResult, ThreatLevel
from app.services.s3_service import s3_service
from app.services.virustotal_service import virustotal_service

scan_bp = Blueprint('scan', __name__)

def calculate_file_hashes(file_content):
    """Calculate MD5, SHA1, and SHA256 hashes of file content."""
    md5_hash = hashlib.md5(file_content).hexdigest()
    sha1_hash = hashlib.sha1(file_content).hexdigest()
    sha256_hash = hashlib.sha256(file_content).hexdigest()
    return md5_hash, sha1_hash, sha256_hash

def allowed_file(filename):
    """Check if file type is allowed (for now, allow all types)."""
    return True

@scan_bp.route('/upload', methods=['POST'])
def upload_file():
    """
    Upload file for scanning.
    
    Returns:
        JSON response with scan ID and upload status
    """
    try:
        # Check if file is present in request
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'File type not allowed'}), 400
        
        # Read file content
        file_content = file.read()
        file_size = len(file_content)
        
        # Check file size
        max_size = current_app.config.get('MAX_CONTENT_LENGTH', 100 * 1024 * 1024)
        if file_size > max_size:
            return jsonify({'error': f'File too large. Maximum size is {max_size // (1024*1024)}MB'}), 400
        
        # Calculate file hashes
        md5_hash, sha1_hash, sha256_hash = calculate_file_hashes(file_content)
        
        # Check if file was already scanned
        existing_scan = ScanRecord.query.filter_by(sha256_hash=sha256_hash).first()
        if existing_scan:
            return jsonify({
                'message': 'File already scanned',
                'scanId': existing_scan.id,
                'filename': file.filename,
                'existingScan': True
            }), 200
        
        # Create secure filename
        original_filename = file.filename
        secure_name = secure_filename(file.filename)
        timestamp = int(time.time())
        s3_key = f"uploads/{timestamp}_{sha256_hash[:8]}_{secure_name}"
        
        # Upload to S3
        s3_url = s3_service.upload_file(
            file_content=file_content,
            key=s3_key,
            content_type=file.content_type
        )
        
        if not s3_url:
            return jsonify({'error': 'Failed to upload file to storage'}), 500
        
        # Create scan record
        scan_record = ScanRecord(
            filename=secure_name,
            original_filename=original_filename,
            file_size=file_size,
            file_path=s3_key,
            md5_hash=md5_hash,
            sha1_hash=sha1_hash,
            sha256_hash=sha256_hash,
            status=ScanStatus.PENDING
        )
        
        db.session.add(scan_record)
        db.session.commit()
        
        # Start async scanning (in a real implementation, this would be a Celery task)
        # For now, we'll simulate the scanning process
        try:
            scan_record.status = ScanStatus.SCANNING
            scan_record.scan_started_at = datetime.utcnow()
            db.session.commit()
            
            # Simulate scanning delay
            time.sleep(2)
            
            # Check VirusTotal
            vt_result = virustotal_service.check_file_hash(sha256_hash)
            if vt_result:
                scan_record.virustotal_scan_id = vt_result.get('scan_id')
                scan_record.virustotal_positives = vt_result.get('positives', 0)
                scan_record.virustotal_total = vt_result.get('total', 0)
                scan_record.virustotal_malicious = vt_result.get('malicious', 0)
                scan_record.virustotal_suspicious = vt_result.get('suspicious', 0)
                scan_record.virustotal_undetected = vt_result.get('undetected', 0)
                scan_record.virustotal_harmless = vt_result.get('harmless', 0)
                scan_record.virustotal_permalink = vt_result.get('permalink')
                
                if vt_result.get('scan_date'):
                    try:
                        scan_record.virustotal_scan_date = datetime.strptime(
                            vt_result['scan_date'], '%Y-%m-%d %H:%M:%S'
                        )
                    except ValueError:
                        pass
            
            # Simulate ClamAV scan results
            scan_record.scan_engine = "ClamAV"
            scan_record.engine_version = "1.0.0"
            scan_record.virus_definitions_version = "20240101.001"
            scan_record.scan_duration_ms = 1500
            
            # Determine scan result based on VirusTotal data
            if vt_result and vt_result.get('malicious', 0) > 0:
                scan_record.scan_result = ScanResult.INFECTED
                scan_record.threat_level = ThreatLevel.HIGH
                scan_record.threats_found = ["Malware.Generic.Detected"]
            elif vt_result and vt_result.get('suspicious', 0) > 0:
                scan_record.scan_result = ScanResult.SUSPICIOUS
                scan_record.threat_level = ThreatLevel.MEDIUM
                scan_record.threats_found = ["Suspicious.File.Detected"]
            else:
                scan_record.scan_result = ScanResult.CLEAN
                scan_record.threat_level = ThreatLevel.LOW
                scan_record.threats_found = []
            
            scan_record.status = ScanStatus.COMPLETED
            scan_record.scan_completed_at = datetime.utcnow()
            db.session.commit()
            
        except Exception as e:
            logging.error(f"Scanning failed for {scan_record.id}: {e}")
            scan_record.status = ScanStatus.ERROR
            scan_record.error_message = str(e)
            scan_record.error_code = "SCAN_ERROR"
            db.session.commit()
        
        return jsonify({
            'message': 'File uploaded and scan initiated',
            'scanId': scan_record.id,
            'filename': original_filename
        }), 201
        
    except Exception as e:
        logging.error(f"File upload failed: {e}")
        return jsonify({'error': 'File upload failed'}), 500

@scan_bp.route('/<scan_id>', methods=['GET'])
def get_scan_result(scan_id):
    """
    Get scan result by ID.
    
    Args:
        scan_id: Scan record ID
        
    Returns:
        JSON response with scan details
    """
    try:
        scan_record = ScanRecord.query.get_or_404(scan_id)
        return jsonify(scan_record.to_dict()), 200
        
    except Exception as e:
        logging.error(f"Failed to get scan result: {e}")
        return jsonify({'error': 'Failed to retrieve scan result'}), 500

@scan_bp.route('', methods=['GET'])
def get_all_scans():
    """
    Get all scan results with pagination and filtering.
    
    Returns:
        JSON response with paginated scan results
    """
    try:
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 20, type=int)
        status_filter = request.args.get('status')
        
        # Limit page size to prevent abuse
        limit = min(limit, 100)
        
        query = ScanRecord.query
        
        # Apply status filter
        if status_filter and status_filter != 'all':
            try:
                status_enum = ScanStatus(status_filter)
                query = query.filter(ScanRecord.status == status_enum)
            except ValueError:
                return jsonify({'error': 'Invalid status filter'}), 400
        
        # Order by upload date (newest first)
        query = query.order_by(ScanRecord.uploaded_at.desc())
        
        # Paginate
        pagination = query.paginate(
            page=page,
            per_page=limit,
            error_out=False
        )
        
        scans = [scan.to_dict() for scan in pagination.items]
        
        return jsonify({
            'scans': scans,
            'total': pagination.total,
            'page': page,
            'totalPages': pagination.pages,
            'hasNext': pagination.has_next,
            'hasPrev': pagination.has_prev
        }), 200
        
    except Exception as e:
        logging.error(f"Failed to get scan results: {e}")
        return jsonify({'error': 'Failed to retrieve scan results'}), 500

@scan_bp.route('/<scan_id>', methods=['DELETE'])
def delete_scan(scan_id):
    """
    Delete scan record and associated file.
    
    Args:
        scan_id: Scan record ID
        
    Returns:
        JSON response confirming deletion
    """
    try:
        scan_record = ScanRecord.query.get_or_404(scan_id)
        
        # Delete file from S3 if exists
        if scan_record.file_path:
            s3_service.delete_file(scan_record.file_path)
        
        # Delete database record
        db.session.delete(scan_record)
        db.session.commit()
        
        return jsonify({'message': 'Scan record deleted successfully'}), 200
        
    except Exception as e:
        logging.error(f"Failed to delete scan record: {e}")
        return jsonify({'error': 'Failed to delete scan record'}), 500

@scan_bp.route('/<scan_id>/rescan', methods=['POST'])
def rescan_file(scan_id):
    """
    Initiate rescan of existing file.
    
    Args:
        scan_id: Scan record ID
        
    Returns:
        JSON response with rescan status
    """
    try:
        scan_record = ScanRecord.query.get_or_404(scan_id)
        
        # Reset scan status
        scan_record.status = ScanStatus.PENDING
        scan_record.scan_result = None
        scan_record.threat_level = None
        scan_record.error_message = None
        scan_record.error_code = None
        scan_record.scan_started_at = None
        scan_record.scan_completed_at = None
        scan_record.threats_found = None
        
        db.session.commit()
        
        # In a real implementation, this would trigger a Celery task
        # For now, just return success
        
        return jsonify({'message': 'Rescan initiated successfully'}), 200
        
    except Exception as e:
        logging.error(f"Failed to initiate rescan: {e}")
        return jsonify({'error': 'Failed to initiate rescan'}), 500