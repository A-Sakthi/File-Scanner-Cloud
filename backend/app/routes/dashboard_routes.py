from flask import Blueprint, jsonify
from sqlalchemy import func, and_
from datetime import datetime, timedelta
import logging

from app import db
from app.models.scan_models import ScanRecord, ScanStatus, ScanResult

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/stats', methods=['GET'])
def get_dashboard_stats():
    """
    Get dashboard statistics.
    
    Returns:
        JSON response with dashboard metrics
    """
    try:
        # Get total scan counts
        total_scans = ScanRecord.query.count()
        
        # Get completed scans
        completed_scans = ScanRecord.query.filter(
            ScanRecord.status == ScanStatus.COMPLETED
        ).count()
        
        # Get clean files
        clean_files = ScanRecord.query.filter(
            and_(
                ScanRecord.status == ScanStatus.COMPLETED,
                ScanRecord.scan_result == ScanResult.CLEAN
            )
        ).count()
        
        # Get infected files
        infected_files = ScanRecord.query.filter(
            and_(
                ScanRecord.status == ScanStatus.COMPLETED,
                ScanRecord.scan_result == ScanResult.INFECTED
            )
        ).count()
        
        # Get suspicious files
        suspicious_files = ScanRecord.query.filter(
            and_(
                ScanRecord.status == ScanStatus.COMPLETED,
                ScanRecord.scan_result == ScanResult.SUSPICIOUS
            )
        ).count()
        
        # Get pending scans
        pending_scans = ScanRecord.query.filter(
            ScanRecord.status.in_([ScanStatus.PENDING, ScanStatus.SCANNING])
        ).count()
        
        # Get today's scans
        today = datetime.utcnow().date()
        today_scans = ScanRecord.query.filter(
            func.date(ScanRecord.uploaded_at) == today
        ).count()
        
        # Calculate additional metrics
        scan_rate = 0
        if total_scans > 0:
            scan_rate = (completed_scans / total_scans) * 100
        
        threat_rate = 0
        if completed_scans > 0:
            threat_rate = ((infected_files + suspicious_files) / completed_scans) * 100
        
        return jsonify({
            'totalScans': total_scans,
            'completedScans': completed_scans,
            'cleanFiles': clean_files,
            'infectedFiles': infected_files,
            'suspiciousFiles': suspicious_files,
            'pendingScans': pending_scans,
            'todayScans': today_scans,
            'scanRate': round(scan_rate, 2),
            'threatRate': round(threat_rate, 2)
        }), 200
        
    except Exception as e:
        logging.error(f"Failed to get dashboard stats: {e}")
        return jsonify({'error': 'Failed to retrieve dashboard statistics'}), 500

@dashboard_bp.route('/trends', methods=['GET'])
def get_scan_trends():
    """
    Get scan trends over time.
    
    Returns:
        JSON response with trend data
    """
    try:
        # Get scan counts for the last 7 days
        trends = []
        for i in range(7):
            date = datetime.utcnow().date() - timedelta(days=i)
            count = ScanRecord.query.filter(
                func.date(ScanRecord.uploaded_at) == date
            ).count()
            
            trends.append({
                'date': date.isoformat(),
                'count': count
            })
        
        # Reverse to get chronological order
        trends.reverse()
        
        return jsonify({'trends': trends}), 200
        
    except Exception as e:
        logging.error(f"Failed to get scan trends: {e}")
        return jsonify({'error': 'Failed to retrieve scan trends'}), 500

@dashboard_bp.route('/threat-summary', methods=['GET'])
def get_threat_summary():
    """
    Get threat level summary.
    
    Returns:
        JSON response with threat level distribution
    """
    try:
        from app.models.scan_models import ThreatLevel
        
        # Count by threat level
        threat_summary = {}
        
        for level in ThreatLevel:
            count = ScanRecord.query.filter(
                and_(
                    ScanRecord.status == ScanStatus.COMPLETED,
                    ScanRecord.threat_level == level
                )
            ).count()
            threat_summary[level.value] = count
        
        return jsonify(threat_summary), 200
        
    except Exception as e:
        logging.error(f"Failed to get threat summary: {e}")
        return jsonify({'error': 'Failed to retrieve threat summary'}), 500

@dashboard_bp.route('/recent-threats', methods=['GET'])
def get_recent_threats():
    """
    Get recent threat detections.
    
    Returns:
        JSON response with recent threat details
    """
    try:
        recent_threats = ScanRecord.query.filter(
            and_(
                ScanRecord.status == ScanStatus.COMPLETED,
                ScanRecord.scan_result.in_([ScanResult.INFECTED, ScanResult.SUSPICIOUS])
            )
        ).order_by(ScanRecord.scan_completed_at.desc()).limit(10).all()
        
        threats_data = []
        for threat in recent_threats:
            threats_data.append({
                'id': threat.id,
                'filename': threat.original_filename,
                'scanResult': threat.scan_result.value,
                'threatLevel': threat.threat_level.value if threat.threat_level else None,
                'threatsFound': threat.threats_found or [],
                'scanDate': threat.scan_completed_at.isoformat() if threat.scan_completed_at else None,
                'virusTotalPositives': threat.virustotal_positives or 0
            })
        
        return jsonify({'recentThreats': threats_data}), 200
        
    except Exception as e:
        logging.error(f"Failed to get recent threats: {e}")
        return jsonify({'error': 'Failed to retrieve recent threats'}), 500

@dashboard_bp.route('/system-health', methods=['GET'])
def get_system_health():
    """
    Get system health metrics.
    
    Returns:
        JSON response with system health status
    """
    try:
        # Check database connectivity
        db_status = 'healthy'
        try:
            db.session.execute('SELECT 1').scalar()
        except Exception:
            db_status = 'unhealthy'
        
        # Check scan queue status
        queue_size = ScanRecord.query.filter(
            ScanRecord.status.in_([ScanStatus.PENDING, ScanStatus.SCANNING])
        ).count()
        
        # Calculate average scan time for completed scans
        avg_scan_time = db.session.query(
            func.avg(ScanRecord.scan_duration_ms)
        ).filter(
            and_(
                ScanRecord.status == ScanStatus.COMPLETED,
                ScanRecord.scan_duration_ms.isnot(None)
            )
        ).scalar()
        
        # Check recent error rate
        recent_errors = ScanRecord.query.filter(
            and_(
                ScanRecord.status == ScanStatus.ERROR,
                ScanRecord.uploaded_at >= datetime.utcnow() - timedelta(hours=24)
            )
        ).count()
        
        recent_total = ScanRecord.query.filter(
            ScanRecord.uploaded_at >= datetime.utcnow() - timedelta(hours=24)
        ).count()
        
        error_rate = 0
        if recent_total > 0:
            error_rate = (recent_errors / recent_total) * 100
        
        return jsonify({
            'database': {
                'status': db_status,
                'connected': db_status == 'healthy'
            },
            'scanQueue': {
                'size': queue_size,
                'status': 'healthy' if queue_size < 100 else 'warning'
            },
            'performance': {
                'avgScanTimeMs': round(avg_scan_time or 0, 2),
                'errorRate24h': round(error_rate, 2)
            },
            'timestamp': datetime.utcnow().isoformat()
        }), 200
        
    except Exception as e:
        logging.error(f"Failed to get system health: {e}")
        return jsonify({'error': 'Failed to retrieve system health'}), 500