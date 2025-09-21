# 🛡️ File Scanner

A comprehensive **File Vulnerability Management & Secure File Analysis Platform** built with modern technologies and AWS integration. This cybersecurity-focused application provides real-time file scanning, threat intelligence, and vulnerability management capabilities.

![Security Scanner Dashboard](https://img.shields.io/badge/File-Scanner-red?style=for-the-badge&logo=shield)
![AWS Ready](https://img.shields.io/badge/AWS-Ready-orange?style=for-the-badge&logo=amazon-aws)
![React](https://img.shields.io/badge/React-18.0-blue?style=for-the-badge&logo=react)
![Flask](https://img.shields.io/badge/Flask-Latest-green?style=for-the-badge&logo=flask)

## 🌟 Features

### 🔒 **Core Security Features**
- **Real-time File Scanning** with ClamAV antivirus engine
- **Threat Intelligence Integration** with VirusTotal API
- **Vulnerability Assessment** and reporting
- **Secure File Storage** on AWS S3 with encryption
- **Hash Analysis** (MD5, SHA1, SHA256) for file integrity

### 🎯 **Modern Interface**
- **Clean Professional UI** with responsive design
- **Real-time Dashboard** with threat analytics
- **Interactive File Upload** with drag-and-drop
- **Responsive Design** for all devices
- **Live Status Updates** during scanning

### ☁️ **Cloud Integration**
- **AWS S3** for secure file storage
- **AWS RDS** for PostgreSQL database
- **AWS EC2** for application hosting
- **CloudFront CDN** for global distribution
- **IAM Security Policies** for access control

### 🚀 **Performance & Scalability**
- **Docker Containerization** for easy deployment
- **Redis Caching** for improved performance
- **Nginx Load Balancing** with reverse proxy
- **Horizontal Scaling** support
- **Health Monitoring** and metrics

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend│    │  Flask Backend  │    │ Scanner Service │
│   (Port 3000)   │◄──►│   (Port 5000)   │◄──►│   (ClamAV)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Nginx       │    │   PostgreSQL    │    │      Redis      │
│  (Port 80/443)  │    │   (Port 5432)   │    │   (Port 6379)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                        AWS Cloud Services                       │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐│
│  │   EC2   │  │   RDS   │  │   S3    │  │   IAM   │  │   VPC   ││
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘  └─────────┘│
└─────────────────────────────────────────────────────────────────┘
```

## 🛠️ Technology Stack

### **Frontend**
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Chart.js** for data visualization
- **Axios** for API communication

### **Backend**
- **Python Flask** with SQLAlchemy ORM
- **PostgreSQL** database
- **Redis** for caching
- **JWT** authentication
- **CORS** enabled

### **Security Tools**
- **ClamAV** antivirus engine
- **VirusTotal API** integration
- **Hash calculation** utilities
- **File type validation**
- **Secure upload handling**

### **Infrastructure**
- **Docker & Docker Compose**
- **Nginx** reverse proxy
- **AWS Services** (EC2, S3, RDS)
- **SSL/TLS** encryption
- **Environment-based configuration**

## 🚀 Quick Start

### **Prerequisites**
- Docker and Docker Compose
- AWS Account (for cloud deployment)
- VirusTotal API Key (optional)
- Git

### **Local Development**

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cloud-security-scanner
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

4. **Initialize the database**
   ```bash
   docker-compose exec backend python init_db.py init
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Documentation: http://localhost:5000/docs

### **Production Deployment**

1. **AWS Deployment (Automated)**
   ```bash
   chmod +x deploy-aws.sh
   ./deploy-aws.sh
   ```

2. **Manual Setup**
   - Configure AWS credentials: `aws configure`
   - Create S3 bucket for file storage
   - Set up RDS PostgreSQL instance
   - Launch EC2 instance with Docker
   - Configure security groups and IAM roles

## 📁 Project Structure

```
cloud-security-scanner/
├── 📁 frontend/               # React application
│   ├── 📁 src/
│   │   ├── 📁 components/     # React components
│   │   ├── 📁 pages/          # Page components
│   │   ├── 📁 services/       # API services
│   │   └── 📁 utils/          # Utility functions
│   ├── 📄 package.json
│   └── 📄 Dockerfile
├── 📁 backend/                # Flask application
│   ├── 📁 app/
│   │   ├── 📁 models/         # Database models
│   │   ├── 📁 routes/         # API routes
│   │   └── 📁 services/       # Business logic
│   ├── 📄 requirements.txt
│   └── 📄 Dockerfile
├── 📁 scanner/                # ClamAV scanner service
│   ├── 📄 scanner.py          # Scanner implementation
│   └── 📄 setup_clamav.sh     # ClamAV setup script
├── 📁 nginx/                  # Nginx configuration
├── 📄 docker-compose.yml      # Docker services
├── 📄 deploy-aws.sh          # AWS deployment script
└── 📄 README.md              # This file
```

## 🔧 Configuration

### **Environment Variables**

Key environment variables (see `.env.example` for complete list):

```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db
DB_PASSWORD=your_secure_password

# AWS Configuration
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=your_bucket_name

# API Keys
VIRUSTOTAL_API_KEY=your_virustotal_key
JWT_SECRET_KEY=your_jwt_secret

# Application
REACT_APP_API_URL=http://localhost:5000
FLASK_ENV=production
```

### **AWS Services Setup**

1. **S3 Bucket Configuration**
   - Enable versioning
   - Configure CORS for frontend access
   - Set up lifecycle policies
   - Enable server-side encryption

2. **RDS Configuration**
   - PostgreSQL 13+
   - Enable automated backups
   - Configure security groups
   - Set up read replicas (optional)

3. **EC2 Security Groups**
   - Port 22 (SSH)
   - Port 80 (HTTP)
   - Port 443 (HTTPS)
   - Port 5432 (PostgreSQL - internal only)

## 📊 API Documentation

### **Core Endpoints**

#### **File Scanning**
```http
POST /api/scan/upload
Content-Type: multipart/form-data

# Upload file for scanning
```

```http
GET /api/scan/status/{scan_id}
# Get scan status and results
```

#### **Dashboard Data**
```http
GET /api/dashboard/stats
# Get dashboard statistics
```

```http
GET /api/dashboard/recent-scans
# Get recent scan results
```

#### **Threat Intelligence**
```http
GET /api/threat-intel/summary
# Get threat intelligence summary
```

#### **Health Monitoring**
```http
GET /api/health
# Application health check
```

### **Response Format**

All API responses follow this structure:
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

## 🔐 Security Features

### **File Upload Security**
- File type validation
- Size limitations (100MB default)
- Virus scanning before processing
- Sandboxed execution environment
- Secure temporary storage

### **API Security**
- JWT token authentication
- Rate limiting (configurable)
- CORS protection
- Input validation and sanitization
- SQL injection prevention

### **Infrastructure Security**
- HTTPS/TLS encryption
- Security headers (HSTS, CSP, etc.)
- VPC network isolation
- IAM role-based access
- Encrypted storage (S3, RDS)

### **Monitoring & Logging**
- Request/response logging
- Security event monitoring
- Performance metrics
- Error tracking and alerting
- Audit trail for file operations

## 🐳 Docker Configuration

### **Services Overview**

- **Frontend**: React app served by Nginx
- **Backend**: Flask API with Gunicorn
- **Database**: PostgreSQL with persistent volume
- **Cache**: Redis for session storage
- **Scanner**: ClamAV daemon for file scanning
- **Proxy**: Nginx reverse proxy with SSL

### **Docker Commands**

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f [service_name]

# Scale services
docker-compose up -d --scale backend=3

# Database operations
docker-compose exec backend python init_db.py init

# Update ClamAV signatures
docker-compose exec clamav freshclam
```

## 📈 Monitoring & Metrics

### **Application Metrics**
- File scan completion rates
- Average scan duration
- Threat detection statistics
- API response times
- Error rates and types

### **Infrastructure Metrics**
- CPU and memory usage
- Disk space utilization
- Network traffic patterns
- Database performance
- Cache hit rates

### **Security Metrics**
- Failed authentication attempts
- Suspicious file uploads
- Malware detection counts
- API abuse patterns
- Security event frequency

## 🧪 Testing

### **Running Tests**

```bash
# Backend tests
cd backend
python -m pytest tests/ -v

# Frontend tests
cd frontend
npm test

# Integration tests
docker-compose -f docker-compose.test.yml up --abort-on-container-exit
```

### **Test Coverage**
- Unit tests for all API endpoints
- Component tests for React UI
- Integration tests for file scanning
- Security tests for authentication
- Performance tests for scalability

## 🚨 Troubleshooting

### **Common Issues**

1. **ClamAV Initialization Slow**
   - Initial signature download takes 5-10 minutes
   - Check container logs: `docker-compose logs clamav`

2. **Database Connection Errors**
   - Verify PostgreSQL container is running
   - Check connection string in environment variables

3. **File Upload Failures**
   - Check file size limits (default 100MB)
   - Verify AWS S3 permissions
   - Ensure sufficient disk space

4. **VirusTotal API Limits**
   - Free tier: 4 requests/minute
   - Consider paid tier for production use

### **Debug Commands**

```bash
# Check service health
docker-compose ps

# Access container shell
docker-compose exec backend bash

# View real-time logs
docker-compose logs -f --tail=100

# Database shell access
docker-compose exec postgres psql -U postgres -d cloudsecurity
```

## 🔄 Backup & Recovery

### **Automated Backups**
- Daily database backups to S3
- Weekly full system snapshots
- File storage replication across regions
- Configuration backup to version control

### **Recovery Procedures**
```bash
# Database restore
docker-compose exec postgres pg_restore -d cloudsecurity backup.sql

# Full system restore from snapshot
aws ec2 create-image --instance-id i-1234567890abcdef0
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

### **Development Guidelines**
- Follow PEP 8 for Python code
- Use ESLint/Prettier for JavaScript/TypeScript
- Write tests for new features
- Update documentation for API changes
- Ensure security best practices

## 📋 TODO / Roadmap

- [ ] **Enhanced Threat Intelligence**
  - Integration with additional threat feeds
  - Machine learning-based threat scoring
  - Custom threat indicator management

- [ ] **Advanced Analytics**
  - Historical trend analysis
  - Predictive threat modeling
  - Custom dashboard creation

- [ ] **Mobile Application**
  - React Native mobile app
  - Push notifications for threats
  - Offline scanning capabilities

- [ ] **Enterprise Features**
  - Multi-tenant architecture
  - LDAP/Active Directory integration
  - Advanced reporting and compliance

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **ClamAV** team for the antivirus engine
- **VirusTotal** for threat intelligence API
- **AWS** for cloud infrastructure
- **Open source community** for the amazing tools and libraries

## 📞 Support

For support and questions:
- 📧 Email: support@cloudsecurityscanner.com
- 📚 Documentation: [Wiki](https://github.com/yourorg/cloud-security-scanner/wiki)
- 🐛 Bug Reports: [Issues](https://github.com/yourorg/cloud-security-scanner/issues)
- 💬 Discussions: [Discussions](https://github.com/yourorg/cloud-security-scanner/discussions)

---

<div align="center">

**🛡️ Built with security in mind | Made for cybersecurity professionals | Ready for enterprise deployment**

[![Security](https://img.shields.io/badge/Security-First-red?style=flat-square)](https://github.com/yourorg/cloud-security-scanner)
[![Cloud](https://img.shields.io/badge/Cloud-Ready-blue?style=flat-square)](https://aws.amazon.com)
[![Docker](https://img.shields.io/badge/Docker-Containerized-blue?style=flat-square)](https://docker.com)
[![Open Source](https://img.shields.io/badge/Open-Source-green?style=flat-square)](https://opensource.org)

</div>

## 🏗️ Architecture Overview

```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   Frontend  │───▶│   Backend    │───▶│  Scanner    │
│   (React)   │    │   (Flask)    │    │  Service    │
└─────────────┘    └──────────────┘    └─────────────┘
       │                   │                   │
       ▼                   ▼                   ▼
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│ CloudFront  │    │     EC2      │    │     S3      │
│   + S3      │    │     ALB      │    │   Bucket    │
└─────────────┘    └──────────────┘    └─────────────┘
                           │
                           ▼
                   ┌──────────────┐
                   │     RDS      │
                   │  (PostgreSQL)│
                   └──────────────┘
```

## 🚀 Features

- **Secure File Upload & Analysis**: Upload files for malware scanning and threat analysis
- **Real-time Threat Detection**: ClamAV integration for malware detection
- **Threat Intelligence**: Hash-based threat lookups using VirusTotal API
- **Dashboard Analytics**: Visual representation of scan results and threats
- **Audit Logging**: Comprehensive logging for security monitoring
- **Scalable Architecture**: AWS-native services for high availability

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Chart.js** for data visualization
- **Axios** for API communication

### Backend
- **Python Flask** with SQLAlchemy
- **PostgreSQL** database
- **Redis** for caching
- **JWT** authentication

### Security Tools
- **ClamAV** for malware scanning
- **VirusTotal API** for threat intelligence
- **Hashlib** for file integrity

### AWS Services
- **EC2** - Backend hosting
- **S3** - File storage
- **RDS** - Database
- **CloudFront** - CDN
- **CloudWatch** - Monitoring
- **IAM** - Security policies

## 📁 Project Structure

```
cloud-security-scanner/
├── frontend/                 # React application
├── backend/                  # Flask API server
├── scanner-service/          # File scanning service
├── deployment/              # AWS deployment scripts
├── docs/                    # Documentation
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- AWS CLI configured
- Docker (optional)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cloud-security-scanner
   ```

2. **Set up Backend**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   flask run
   ```

3. **Set up Frontend**
   ```bash
   cd frontend
   npm install
   npm start
   ```

4. **Set up Scanner Service**
   ```bash
   cd scanner-service
   pip install -r requirements.txt
   python scanner.py
   ```

## 🔐 Security Features

- **Secure File Handling**: Isolated quarantine bucket for uploads
- **IAM Integration**: Least-privilege access controls
- **Encrypted Storage**: S3 server-side encryption
- **Network Security**: VPC with security groups
- **Audit Trail**: Comprehensive logging with CloudWatch

## 📊 Monitoring & Analytics

- Real-time scanning metrics
- Threat detection statistics
- Performance monitoring
- Security event alerts

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🔗 Links

- [Architecture Documentation](docs/architecture.md)
- [Deployment Guide](docs/deployment.md)
- [API Documentation](docs/api.md)
- [Security Guidelines](docs/security.md)