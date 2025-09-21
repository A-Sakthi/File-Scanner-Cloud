from flask import Blueprint, request, jsonify
import logging

from app.services.virustotal_service import virustotal_service
from app.models.scan_models import ThreatIntelligence
from app import db

threat_intel_bp = Blueprint('threat_intel', __name__)

@threat_intel_bp.route('/<hash_value>', methods=['GET'])
def get_threat_intelligence(hash_value):
    """
    Get threat intelligence for a hash value.
    
    Args:
        hash_value: File hash (MD5, SHA1, or SHA256)
        
    Returns:
        JSON response with threat intelligence data
    """
    try:
        # Validate hash format
        hash_value = hash_value.lower().strip()
        
        if len(hash_value) == 32:
            hash_type = 'md5'
        elif len(hash_value) == 40:
            hash_type = 'sha1'
        elif len(hash_value) == 64:
            hash_type = 'sha256'
        else:
            return jsonify({'error': 'Invalid hash format'}), 400
        
        # Check local threat intelligence database
        local_intel = ThreatIntelligence.query.filter_by(hash_value=hash_value).first()
        
        # If not found locally, query VirusTotal
        if not local_intel:
            vt_result = virustotal_service.check_file_hash(hash_value)
            
            if vt_result:
                # Determine reputation based on VirusTotal results
                reputation = 'unknown'
                confidence = 50
                sources = ['VirusTotal']
                threat_types = []
                
                malicious_count = vt_result.get('malicious', 0)
                suspicious_count = vt_result.get('suspicious', 0)
                total_count = vt_result.get('total', 0)
                
                if malicious_count > 0:
                    reputation = 'malicious'
                    confidence = min(90, 60 + (malicious_count * 5))
                    threat_types = ['malware']
                elif suspicious_count > 0:
                    reputation = 'suspicious'
                    confidence = min(80, 40 + (suspicious_count * 10))
                    threat_types = ['potentially unwanted']
                elif total_count > 0:
                    reputation = 'clean'
                    confidence = min(95, 70 + ((total_count - malicious_count - suspicious_count) * 2))
                
                # Create and store local intelligence record
                local_intel = ThreatIntelligence(
                    hash_value=hash_value,
                    hash_type=hash_type,
                    reputation=reputation,
                    confidence=confidence,
                    sources=sources,
                    threat_types=threat_types
                )
                
                db.session.add(local_intel)
                db.session.commit()
            else:
                # No data available
                return jsonify({
                    'reputation': 'unknown',
                    'confidence': 0,
                    'sources': [],
                    'threatTypes': [],
                    'lastSeen': None
                }), 200
        
        return jsonify(local_intel.to_dict()), 200
        
    except Exception as e:
        logging.error(f"Failed to get threat intelligence for {hash_value}: {e}")
        return jsonify({'error': 'Failed to retrieve threat intelligence'}), 500

@threat_intel_bp.route('/url', methods=['POST'])
def check_url_reputation():
    """
    Check URL reputation.
    
    Returns:
        JSON response with URL reputation data
    """
    try:
        data = request.get_json()
        
        if not data or 'url' not in data:
            return jsonify({'error': 'URL is required'}), 400
        
        url = data['url'].strip()
        
        if not url:
            return jsonify({'error': 'URL cannot be empty'}), 400
        
        # Check URL with VirusTotal
        vt_result = virustotal_service.check_url(url)
        
        if vt_result:
            malicious_count = 0
            suspicious_count = 0
            total_count = vt_result.get('total', 0)
            
            # Count malicious and suspicious results
            scans = vt_result.get('scans', {})
            for engine, result in scans.items():
                if isinstance(result, dict):
                    if result.get('detected'):
                        result_category = result.get('result', '').lower()
                        if 'malware' in result_category or 'malicious' in result_category:
                            malicious_count += 1
                        elif 'suspicious' in result_category or 'phishing' in result_category:
                            suspicious_count += 1
            
            # Determine reputation
            reputation = 'unknown'
            confidence = 50
            threat_types = []
            
            if malicious_count > 0:
                reputation = 'malicious'
                confidence = min(90, 60 + (malicious_count * 5))
                threat_types = ['malicious site']
            elif suspicious_count > 0:
                reputation = 'suspicious'
                confidence = min(80, 40 + (suspicious_count * 10))
                threat_types = ['suspicious site']
            elif total_count > 0:
                reputation = 'clean'
                confidence = min(95, 70 + ((total_count - malicious_count - suspicious_count) * 2))
            
            return jsonify({
                'reputation': reputation,
                'confidence': confidence,
                'sources': ['VirusTotal'],
                'threatTypes': threat_types,
                'lastSeen': vt_result.get('scan_date'),
                'details': {
                    'malicious': malicious_count,
                    'suspicious': suspicious_count,
                    'total': total_count,
                    'permalink': vt_result.get('permalink')
                }
            }), 200
        else:
            return jsonify({
                'reputation': 'unknown',
                'confidence': 0,
                'sources': [],
                'threatTypes': [],
                'lastSeen': None
            }), 200
        
    except Exception as e:
        logging.error(f"Failed to check URL reputation: {e}")
        return jsonify({'error': 'Failed to check URL reputation'}), 500

@threat_intel_bp.route('/bulk', methods=['POST'])
def bulk_threat_check():
    """
    Check multiple hashes for threat intelligence.
    
    Returns:
        JSON response with bulk threat intelligence data
    """
    try:
        data = request.get_json()
        
        if not data or 'hashes' not in data:
            return jsonify({'error': 'Hashes list is required'}), 400
        
        hashes = data['hashes']
        
        if not isinstance(hashes, list) or len(hashes) == 0:
            return jsonify({'error': 'Invalid hashes list'}), 400
        
        # Limit bulk requests to prevent abuse
        if len(hashes) > 100:
            return jsonify({'error': 'Maximum 100 hashes per request'}), 400
        
        results = {}
        
        for hash_value in hashes:
            hash_value = hash_value.lower().strip()
            
            # Validate hash format
            if len(hash_value) not in [32, 40, 64]:
                results[hash_value] = {'error': 'Invalid hash format'}
                continue
            
            # Check local database first
            local_intel = ThreatIntelligence.query.filter_by(hash_value=hash_value).first()
            
            if local_intel:
                results[hash_value] = local_intel.to_dict()
            else:
                # For bulk requests, just return unknown if not in local database
                # to avoid overwhelming external APIs
                results[hash_value] = {
                    'reputation': 'unknown',
                    'confidence': 0,
                    'sources': [],
                    'threatTypes': [],
                    'lastSeen': None
                }
        
        return jsonify({'results': results}), 200
        
    except Exception as e:
        logging.error(f"Failed to perform bulk threat check: {e}")
        return jsonify({'error': 'Failed to perform bulk threat check'}), 500

@threat_intel_bp.route('/stats', methods=['GET'])
def get_threat_stats():
    """
    Get threat intelligence statistics.
    
    Returns:
        JSON response with threat intelligence metrics
    """
    try:
        from sqlalchemy import func
        
        # Get total intelligence records
        total_records = ThreatIntelligence.query.count()
        
        # Get counts by reputation
        reputation_stats = db.session.query(
            ThreatIntelligence.reputation,
            func.count(ThreatIntelligence.id)
        ).group_by(ThreatIntelligence.reputation).all()
        
        reputation_counts = {}
        for reputation, count in reputation_stats:
            reputation_counts[reputation] = count
        
        # Get counts by hash type
        hash_type_stats = db.session.query(
            ThreatIntelligence.hash_type,
            func.count(ThreatIntelligence.id)
        ).group_by(ThreatIntelligence.hash_type).all()
        
        hash_type_counts = {}
        for hash_type, count in hash_type_stats:
            hash_type_counts[hash_type] = count
        
        return jsonify({
            'totalRecords': total_records,
            'reputationBreakdown': reputation_counts,
            'hashTypeBreakdown': hash_type_counts
        }), 200
        
    except Exception as e:
        logging.error(f"Failed to get threat intelligence stats: {e}")
        return jsonify({'error': 'Failed to retrieve threat intelligence statistics'}), 500