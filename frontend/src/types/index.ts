export interface ScanResult {
  id: string;
  filename: string;
  fileSize: number;
  uploadedAt: string;
  status: 'pending' | 'scanning' | 'completed' | 'error';
  scanResult: 'clean' | 'infected' | 'suspicious' | null;
  sha256: string;
  md5: string;
  threatLevel: 'low' | 'medium' | 'high' | 'critical' | null;
  virusTotalResult?: VirusTotalResult;
  scanDetails?: ScanDetails;
}

export interface ScanDetails {
  scanEngine: string;
  scanTime: number;
  virusDefinitionVersion: string;
  threatsFound: string[];
  engineVersion: string;
}

export interface VirusTotalResult {
  positives: number;
  total: number;
  scanDate: string;
  permalink: string;
  malicious: number;
  suspicious: number;
  undetected: number;
  harmless: number;
}

export interface UploadResponse {
  message: string;
  scanId: string;
  filename: string;
}

export interface DashboardStats {
  totalScans: number;
  cleanFiles: number;
  infectedFiles: number;
  suspiciousFiles: number;
  pendingScans: number;
  todayScans: number;
}

export interface ThreatIntelligence {
  reputation: 'clean' | 'malicious' | 'suspicious' | 'unknown';
  sources: string[];
  lastSeen: string;
  threatTypes: string[];
  confidence: number;
}

export interface ApiError {
  message: string;
  code: string;
  details?: any;
}