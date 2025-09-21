# API Documentation

This document provides comprehensive information about the Cloud Security Scanner API endpoints, request/response formats, and authentication mechanisms.

## Base URL

```
http://localhost:5000/api  # Development
https://your-domain.com/api  # Production
```

## Authentication

The API uses JWT (JSON Web Token) authentication for protected endpoints.

### Get Token
```http
POST /auth/login
Content-Type: application/json

{
    "username": "admin",
    "password": "your_password"
}
```

**Response:**
```json
{
    "success": true,
    "data": {
        "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
        "expires_in": 3600
    },
    "message": "Login successful"
}
```

### Using the Token
Include the token in the Authorization header:
```http
Authorization: Bearer <your_token>
```

## File Scanning Endpoints

### Upload File for Scanning

Upload a file for malware scanning and analysis.

```http
POST /scan/upload
Content-Type: multipart/form-data
Authorization: Bearer <token>
```

**Parameters:**
- `file` (required): The file to upload and scan
- `scan_type` (optional): Type of scan (quick, full, custom)
- `notify_email` (optional): Email for scan completion notification

**Example Request:**
```bash
curl -X POST \
  http://localhost:5000/api/scan/upload \
  -H 'Authorization: Bearer <token>' \
  -F 'file=@suspicious_file.exe' \
  -F 'scan_type=full'
```

**Response:**
```json
{
    "success": true,
    "data": {
        "scan_id": "scan_123456789",
        "file_id": "file_987654321",
        "filename": "suspicious_file.exe",
        "file_size": 2048576,
        "status": "queued",
        "estimated_time": 300
    },
    "message": "File uploaded successfully. Scan initiated."
}
```

### Get Scan Status

Check the status and results of a file scan.

```http
GET /scan/status/{scan_id}
Authorization: Bearer <token>
```

**Response:**
```json
{
    "success": true,
    "data": {
        "scan_id": "scan_123456789",
        "status": "completed",
        "filename": "suspicious_file.exe",
        "file_size": 2048576,
        "file_hashes": {
            "md5": "d41d8cd98f00b204e9800998ecf8427e",
            "sha1": "da39a3ee5e6b4b0d3255bfef95601890afd80709",
            "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        },
        "scan_results": {
            "is_malicious": false,
            "threat_level": "low",
            "threats_detected": [],
            "engine_version": "ClamAV 0.103.5",
            "signatures_version": "26301"
        },
        "virustotal_results": {
            "scan_date": "2024-01-15T10:30:00Z",
            "positives": 0,
            "total": 67,
            "permalink": "https://virustotal.com/file/..."
        },
        "scan_duration": 45.6,
        "created_at": "2024-01-15T10:25:00Z",
        "completed_at": "2024-01-15T10:25:45Z"
    },
    "message": "Scan completed successfully"
}
```

### Get Scan History

Retrieve scan history for the authenticated user.

```http
GET /scan/history?page=1&limit=20&status=completed
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Number of results per page (default: 20, max: 100)
- `status` (optional): Filter by status (queued, scanning, completed, failed)
- `start_date` (optional): Filter scans from date (ISO format)
- `end_date` (optional): Filter scans to date (ISO format)

**Response:**
```json
{
    "success": true,
    "data": {
        "scans": [
            {
                "scan_id": "scan_123456789",
                "filename": "suspicious_file.exe",
                "status": "completed",
                "is_malicious": false,
                "created_at": "2024-01-15T10:25:00Z"
            }
        ],
        "pagination": {
            "page": 1,
            "limit": 20,
            "total": 150,
            "pages": 8
        }
    },
    "message": "Scan history retrieved successfully"
}
```

## Dashboard Endpoints

### Get Dashboard Statistics

Retrieve overview statistics for the dashboard.

```http
GET /dashboard/stats
Authorization: Bearer <token>
```

**Response:**
```json
{
    "success": true,
    "data": {
        "total_scans": 1250,
        "threats_detected": 45,
        "clean_files": 1205,
        "scans_today": 78,
        "threats_today": 3,
        "scan_success_rate": 98.5,
        "average_scan_time": 32.4,
        "top_threat_types": [
            {"type": "Trojan", "count": 20},
            {"type": "Virus", "count": 15},
            {"type": "Adware", "count": 10}
        ]
    },
    "message": "Dashboard statistics retrieved successfully"
}
```

### Get Recent Scans

Get the most recent scan results for dashboard display.

```http
GET /dashboard/recent-scans?limit=10
Authorization: Bearer <token>
```

**Response:**
```json
{
    "success": true,
    "data": {
        "recent_scans": [
            {
                "scan_id": "scan_123456789",
                "filename": "document.pdf",
                "status": "completed",
                "is_malicious": false,
                "scan_duration": 15.2,
                "created_at": "2024-01-15T11:45:00Z"
            }
        ]
    },
    "message": "Recent scans retrieved successfully"
}
```

### Get Scan Trends

Get scan trends data for charts and graphs.

```http
GET /dashboard/trends?period=7d
Authorization: Bearer <token>
```

**Query Parameters:**
- `period`: Time period (1d, 7d, 30d, 90d)

**Response:**
```json
{
    "success": true,
    "data": {
        "period": "7d",
        "scan_counts": [
            {"date": "2024-01-09", "scans": 45, "threats": 2},
            {"date": "2024-01-10", "scans": 52, "threats": 1},
            {"date": "2024-01-11", "scans": 38, "threats": 0}
        ],
        "threat_distribution": [
            {"category": "Malware", "count": 25},
            {"category": "Virus", "count": 15},
            {"category": "Suspicious", "count": 5}
        ]
    },
    "message": "Trends data retrieved successfully"
}
```

## Threat Intelligence Endpoints

### Get Threat Summary

Get a summary of threat intelligence data.

```http
GET /threat-intel/summary
Authorization: Bearer <token>
```

**Response:**
```json
{
    "success": true,
    "data": {
        "total_indicators": 15420,
        "new_indicators_today": 45,
        "high_confidence": 12850,
        "medium_confidence": 2100,
        "low_confidence": 470,
        "top_threat_families": [
            {"family": "Emotet", "indicators": 245},
            {"family": "TrickBot", "indicators": 189},
            {"family": "Ryuk", "indicators": 156}
        ],
        "recent_updates": "2024-01-15T10:00:00Z"
    },
    "message": "Threat intelligence summary retrieved successfully"
}
```

### Search Threat Intelligence

Search for threat intelligence by hash, IP, domain, or URL.

```http
GET /threat-intel/search?query=d41d8cd98f00b204e9800998ecf8427e&type=hash
Authorization: Bearer <token>
```

**Query Parameters:**
- `query` (required): Search term
- `type` (required): Type of indicator (hash, ip, domain, url)

**Response:**
```json
{
    "success": true,
    "data": {
        "indicator": "d41d8cd98f00b204e9800998ecf8427e",
        "type": "hash",
        "threat_level": "high",
        "confidence": "high",
        "first_seen": "2024-01-10T08:30:00Z",
        "last_seen": "2024-01-15T09:15:00Z",
        "sources": ["VirusTotal", "Internal"],
        "descriptions": [
            "Known malicious file associated with banking trojan"
        ],
        "tags": ["banking", "trojan", "financial"]
    },
    "message": "Threat intelligence found"
}
```

## System Health Endpoints

### Health Check

Basic health check endpoint for monitoring.

```http
GET /health
```

**Response:**
```json
{
    "success": true,
    "data": {
        "status": "healthy",
        "timestamp": "2024-01-15T12:00:00Z",
        "version": "1.0.0",
        "uptime": 86400,
        "services": {
            "database": "healthy",
            "redis": "healthy",
            "clamav": "healthy",
            "storage": "healthy"
        }
    },
    "message": "System is healthy"
}
```

### Detailed Health Check

Comprehensive health check with service details.

```http
GET /health/detailed
Authorization: Bearer <token>
```

**Response:**
```json
{
    "success": true,
    "data": {
        "status": "healthy",
        "services": {
            "database": {
                "status": "healthy",
                "response_time": 12.5,
                "connections": 5,
                "last_check": "2024-01-15T12:00:00Z"
            },
            "clamav": {
                "status": "healthy",
                "version": "0.103.5",
                "signatures": 26301,
                "last_update": "2024-01-15T06:00:00Z"
            }
        },
        "performance": {
            "cpu_usage": 25.6,
            "memory_usage": 68.2,
            "disk_usage": 45.8
        }
    },
    "message": "Detailed system health retrieved"
}
```

## Error Handling

The API uses standard HTTP status codes and returns errors in a consistent format:

### Error Response Format

```json
{
    "success": false,
    "error": {
        "code": "VALIDATION_ERROR",
        "message": "Invalid file format",
        "details": {
            "field": "file",
            "allowed_types": [".exe", ".dll", ".pdf"]
        }
    },
    "timestamp": "2024-01-15T12:00:00Z"
}
```

### Common Error Codes

| Status | Code | Description |
|--------|------|-------------|
| 400 | VALIDATION_ERROR | Invalid request parameters |
| 401 | UNAUTHORIZED | Invalid or missing authentication |
| 403 | FORBIDDEN | Insufficient permissions |
| 404 | NOT_FOUND | Resource not found |
| 413 | FILE_TOO_LARGE | File exceeds size limit |
| 415 | UNSUPPORTED_TYPE | Unsupported file type |
| 429 | RATE_LIMITED | Too many requests |
| 500 | INTERNAL_ERROR | Server error |
| 503 | SERVICE_UNAVAILABLE | Service temporarily unavailable |

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **Default**: 100 requests per hour per IP
- **Authenticated**: 1000 requests per hour per user
- **File uploads**: 10 uploads per hour per user

Rate limit headers are included in responses:
```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1642248000
```

## Request/Response Examples

### cURL Examples

**Upload and scan a file:**
```bash
curl -X POST \
  http://localhost:5000/api/scan/upload \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -F 'file=@suspicious.exe' \
  -F 'scan_type=full'
```

**Check scan status:**
```bash
curl -X GET \
  http://localhost:5000/api/scan/status/scan_123456789 \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

**Get dashboard stats:**
```bash
curl -X GET \
  http://localhost:5000/api/dashboard/stats \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

### Python Examples

```python
import requests

# Login and get token
login_response = requests.post('http://localhost:5000/api/auth/login', json={
    'username': 'admin',
    'password': 'password'
})
token = login_response.json()['data']['token']

# Upload file
with open('suspicious.exe', 'rb') as f:
    upload_response = requests.post(
        'http://localhost:5000/api/scan/upload',
        headers={'Authorization': f'Bearer {token}'},
        files={'file': f}
    )

scan_id = upload_response.json()['data']['scan_id']

# Check status
status_response = requests.get(
    f'http://localhost:5000/api/scan/status/{scan_id}',
    headers={'Authorization': f'Bearer {token}'}
)
```

### JavaScript Examples

```javascript
// Login and get token
const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username: 'admin', password: 'password'})
});
const {data: {token}} = await loginResponse.json();

// Upload file
const formData = new FormData();
formData.append('file', fileInput.files[0]);

const uploadResponse = await fetch('http://localhost:5000/api/scan/upload', {
    method: 'POST',
    headers: {'Authorization': `Bearer ${token}`},
    body: formData
});

const {data: {scan_id}} = await uploadResponse.json();

// Check status
const statusResponse = await fetch(`http://localhost:5000/api/scan/status/${scan_id}`, {
    headers: {'Authorization': `Bearer ${token}`}
});
```

## WebSocket Events (Future Enhancement)

For real-time updates, the API will support WebSocket connections:

```javascript
const ws = new WebSocket('ws://localhost:5000/ws');
ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.type === 'scan_update') {
        updateScanStatus(data.scan_id, data.status);
    }
};
```

## SDK and Libraries

Official SDKs will be available for:
- Python (`pip install cloud-security-scanner-sdk`)
- JavaScript/Node.js (`npm install cloud-security-scanner-sdk`)
- Java (Maven/Gradle)
- .NET (NuGet)

## Support

For API support:
- 📧 Email: api-support@cloudsecurityscanner.com
- 📚 Documentation: https://docs.cloudsecurityscanner.com
- 💬 Community: https://community.cloudsecurityscanner.com