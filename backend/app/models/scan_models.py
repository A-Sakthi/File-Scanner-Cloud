from app import db
from datetime import datetime
from enum import Enum
import uuid

class ScanStatus(Enum):
    PENDING = "pending"
    SCANNING = "scanning"
    COMPLETED = "completed"
    ERROR = "error"

class ScanResult(Enum):
    CLEAN = "clean"
    INFECTED = "infected"
    SUSPICIOUS = "suspicious"

class ThreatLevel(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class ScanRecord(db.Model):
    """Model for storing file scan records."""
    
    __tablename__ = 'scan_records'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_size = db.Column(db.BigInteger, nullable=False)
    file_path = db.Column(db.String(512), nullable=True)  # S3 path
    
    # File hashes
    md5_hash = db.Column(db.String(32), nullable=False, index=True)
    sha1_hash = db.Column(db.String(40), nullable=False, index=True)
    sha256_hash = db.Column(db.String(64), nullable=False, index=True)
    
    # Scan status and results
    status = db.Column(db.Enum(ScanStatus), default=ScanStatus.PENDING, nullable=False)
    scan_result = db.Column(db.Enum(ScanResult), nullable=True)
    threat_level = db.Column(db.Enum(ThreatLevel), nullable=True)
    
    # Timestamps
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    scan_started_at = db.Column(db.DateTime, nullable=True)
    scan_completed_at = db.Column(db.DateTime, nullable=True)
    
    # Scan details
    scan_engine = db.Column(db.String(100), nullable=True)
    engine_version = db.Column(db.String(50), nullable=True)
    virus_definitions_version = db.Column(db.String(50), nullable=True)
    scan_duration_ms = db.Column(db.Integer, nullable=True)
    
    # Threats found
    threats_found = db.Column(db.JSON, nullable=True)  # List of threat names
    
    # VirusTotal results
    virustotal_scan_id = db.Column(db.String(255), nullable=True)
    virustotal_positives = db.Column(db.Integer, nullable=True)
    virustotal_total = db.Column(db.Integer, nullable=True)
    virustotal_malicious = db.Column(db.Integer, nullable=True)
    virustotal_suspicious = db.Column(db.Integer, nullable=True)
    virustotal_undetected = db.Column(db.Integer, nullable=True)
    virustotal_harmless = db.Column(db.Integer, nullable=True)
    virustotal_permalink = db.Column(db.String(512), nullable=True)
    virustotal_scan_date = db.Column(db.DateTime, nullable=True)
    
    # Error information
    error_message = db.Column(db.Text, nullable=True)
    error_code = db.Column(db.String(50), nullable=True)
    
    def to_dict(self):
        """Convert model to dictionary for JSON serialization."""
        return {
            'id': self.id,
            'filename': self.original_filename,
            'fileSize': self.file_size,
            'uploadedAt': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'status': self.status.value if self.status else None,
            'scanResult': self.scan_result.value if self.scan_result else None,
            'threatLevel': self.threat_level.value if self.threat_level else None,
            'sha256': self.sha256_hash,
            'md5': self.md5_hash,
            'scanDetails': {
                'scanEngine': self.scan_engine,
                'engineVersion': self.engine_version,
                'scanTime': self.scan_duration_ms,
                'virusDefinitionVersion': self.virus_definitions_version,
                'threatsFound': self.threats_found or []
            } if self.scan_engine else None,
            'virusTotalResult': {
                'positives': self.virustotal_positives,
                'total': self.virustotal_total,
                'malicious': self.virustotal_malicious,
                'suspicious': self.virustotal_suspicious,
                'undetected': self.virustotal_undetected,
                'harmless': self.virustotal_harmless,
                'permalink': self.virustotal_permalink,
                'scanDate': self.virustotal_scan_date.isoformat() if self.virustotal_scan_date else None
            } if self.virustotal_scan_id else None
        }

class ThreatIntelligence(db.Model):
    """Model for storing threat intelligence data."""
    
    __tablename__ = 'threat_intelligence'
    
    id = db.Column(db.Integer, primary_key=True)
    hash_value = db.Column(db.String(64), unique=True, nullable=False, index=True)
    hash_type = db.Column(db.String(10), nullable=False)  # md5, sha1, sha256
    
    # Reputation data
    reputation = db.Column(db.String(20), nullable=False)  # clean, malicious, suspicious, unknown
    confidence = db.Column(db.Integer, default=0)  # 0-100
    
    # Intelligence sources
    sources = db.Column(db.JSON, nullable=True)  # List of source names
    threat_types = db.Column(db.JSON, nullable=True)  # List of threat categories
    
    # Timestamps
    first_seen = db.Column(db.DateTime, nullable=True)
    last_seen = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    def to_dict(self):
        """Convert model to dictionary for JSON serialization."""
        return {
            'reputation': self.reputation,
            'confidence': self.confidence,
            'sources': self.sources or [],
            'threatTypes': self.threat_types or [],
            'lastSeen': self.last_seen.isoformat() if self.last_seen else None,
            'firstSeen': self.first_seen.isoformat() if self.first_seen else None
        }

class SystemMetrics(db.Model):
    """Model for storing system metrics and statistics."""
    
    __tablename__ = 'system_metrics'
    
    id = db.Column(db.Integer, primary_key=True)
    metric_name = db.Column(db.String(100), nullable=False)
    metric_value = db.Column(db.Float, nullable=False)
    metric_type = db.Column(db.String(50), nullable=False)  # counter, gauge, histogram
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    tags = db.Column(db.JSON, nullable=True)  # Additional metadata
    
    __table_args__ = (
        db.Index('idx_metrics_name_timestamp', 'metric_name', 'timestamp'),
    )