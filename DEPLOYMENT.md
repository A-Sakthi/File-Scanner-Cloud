# Deployment Guide

This guide provides step-by-step instructions for deploying the Cloud Security Scanner to various environments.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [AWS Cloud Deployment](#aws-cloud-deployment)
4. [Docker Deployment](#docker-deployment)
5. [Manual Installation](#manual-installation)
6. [Configuration](#configuration)
7. [Monitoring & Maintenance](#monitoring--maintenance)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### System Requirements

**Minimum Requirements:**
- CPU: 2 cores
- RAM: 4GB
- Storage: 20GB
- OS: Ubuntu 20.04+ / Amazon Linux 2

**Recommended for Production:**
- CPU: 4+ cores
- RAM: 8GB+
- Storage: 100GB+ SSD
- OS: Ubuntu 20.04 LTS

### Required Software

- **Docker** 20.10+
- **Docker Compose** 1.29+
- **Git** 2.25+
- **AWS CLI** 2.0+ (for cloud deployment)
- **Node.js** 18+ (for frontend development)
- **Python** 3.9+ (for backend development)

### External Services

- **AWS Account** with appropriate permissions
- **VirusTotal API Key** (optional but recommended)
- **Domain name** and SSL certificate (for production)

## Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/cloud-security-scanner.git
cd cloud-security-scanner
```

### 2. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
nano .env
```

**Required environment variables:**
```bash
# Database
DB_PASSWORD=your_secure_database_password
DATABASE_URL=postgresql://postgres:${DB_PASSWORD}@postgres:5432/cloudsecurity

# Redis
REDIS_PASSWORD=your_secure_redis_password

# JWT Secret
JWT_SECRET_KEY=your_super_secret_jwt_key_minimum_32_characters

# VirusTotal (optional)
VIRUSTOTAL_API_KEY=your_virustotal_api_key

# AWS (for file storage)
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_S3_BUCKET=your_s3_bucket_name
AWS_DEFAULT_REGION=us-east-1
```

### 3. Start Development Environment

```bash
# Start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f
```

### 4. Initialize Database

```bash
# Wait for services to start (about 2-3 minutes)
sleep 180

# Initialize database
docker-compose exec backend python init_db.py init

# Verify database
docker-compose exec backend python init_db.py check
```

### 5. Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Health Check:** http://localhost:5000/api/health

## AWS Cloud Deployment

### Automated Deployment

The easiest way to deploy to AWS is using the provided deployment script:

```bash
# Make script executable
chmod +x deploy-aws.sh

# Run deployment
./deploy-aws.sh
```

This script will:
- Create S3 bucket for file storage
- Launch RDS PostgreSQL instance
- Create EC2 instance with security groups
- Set up networking and IAM roles
- Provide connection details

### Manual AWS Setup

#### 1. Create S3 Bucket

```bash
# Create bucket with unique name
aws s3 mb s3://your-unique-bucket-name-$(date +%s) --region us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket your-bucket-name \
  --versioning-configuration Status=Enabled

# Configure CORS
aws s3api put-bucket-cors \
  --bucket your-bucket-name \
  --cors-configuration file://s3-cors.json
```

**s3-cors.json:**
```json
{
    "CORSRules": [
        {
            "AllowedHeaders": ["*"],
            "AllowedMethods": ["GET", "POST", "PUT", "DELETE"],
            "AllowedOrigins": ["*"],
            "ExposeHeaders": []
        }
    ]
}
```

#### 2. Create RDS Instance

```bash
# Create DB subnet group
aws rds create-db-subnet-group \
  --db-subnet-group-name scanner-subnet-group \
  --db-subnet-group-description "Subnet group for scanner DB" \
  --subnet-ids subnet-12345 subnet-67890

# Create RDS instance
aws rds create-db-instance \
  --db-instance-identifier cloud-scanner-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username postgres \
  --master-user-password YOUR_SECURE_PASSWORD \
  --allocated-storage 20 \
  --db-name cloudsecurity \
  --storage-encrypted
```

#### 3. Launch EC2 Instance

```bash
# Create security group
aws ec2 create-security-group \
  --group-name scanner-sg \
  --description "Security group for Cloud Scanner"

# Add rules
aws ec2 authorize-security-group-ingress \
  --group-name scanner-sg \
  --protocol tcp \
  --port 22 \
  --cidr 0.0.0.0/0

aws ec2 authorize-security-group-ingress \
  --group-name scanner-sg \
  --protocol tcp \
  --port 80 \
  --cidr 0.0.0.0/0

aws ec2 authorize-security-group-ingress \
  --group-name scanner-sg \
  --protocol tcp \
  --port 443 \
  --cidr 0.0.0.0/0

# Launch instance
aws ec2 run-instances \
  --image-id ami-0c02fb55956c7d316 \
  --count 1 \
  --instance-type t3.medium \
  --key-name your-key-pair \
  --security-groups scanner-sg \
  --user-data file://user-data.sh
```

#### 4. Deploy Application to EC2

```bash
# SSH into instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Clone repository
git clone https://github.com/your-org/cloud-security-scanner.git
cd cloud-security-scanner

# Configure environment
cp .env.example .env
nano .env

# Start services
docker-compose up -d

# Initialize database
docker-compose exec backend python init_db.py init
```

## Docker Deployment

### Production Docker Compose

For production deployment, use the production docker-compose file:

```bash
# Use production configuration
docker-compose -f docker-compose.prod.yml up -d

# Or set environment
export COMPOSE_FILE=docker-compose.prod.yml
docker-compose up -d
```

### Docker Swarm Deployment

For high availability with Docker Swarm:

```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.swarm.yml scanner

# Check services
docker service ls
```

### Kubernetes Deployment

Kubernetes manifests are provided in the `k8s/` directory:

```bash
# Apply configurations
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/postgres.yaml
kubectl apply -f k8s/redis.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
kubectl apply -f k8s/ingress.yaml

# Check status
kubectl get pods -n cloud-scanner
```

## Manual Installation

### 1. Install Dependencies

**Ubuntu/Debian:**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.12.2/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install other dependencies
sudo apt install -y git nginx postgresql-client redis-tools
```

**CentOS/RHEL:**
```bash
# Install Docker
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.12.2/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install other dependencies
sudo yum install -y git nginx postgresql redis
```

### 2. Configure Firewall

```bash
# Ubuntu (UFW)
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# CentOS (firewalld)
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

### 3. Set Up SSL Certificate

**Using Let's Encrypt:**
```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 4. Configure Nginx

```bash
# Create site configuration
sudo nano /etc/nginx/sites-available/cloud-scanner

# Enable site
sudo ln -s /etc/nginx/sites-available/cloud-scanner /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Configuration

### Environment Variables

**Complete .env file template:**
```bash
# Database Configuration
DB_PASSWORD=your_secure_database_password_here
DATABASE_URL=postgresql://postgres:${DB_PASSWORD}@postgres:5432/cloudsecurity

# Redis Configuration
REDIS_PASSWORD=your_secure_redis_password_here
REDIS_URL=redis://:${REDIS_PASSWORD}@redis:6379/0

# AWS Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_DEFAULT_REGION=us-east-1
AWS_S3_BUCKET=your_s3_bucket_name

# API Keys
VIRUSTOTAL_API_KEY=your_virustotal_api_key_here
JWT_SECRET_KEY=your_super_secret_jwt_key_change_this_to_something_random

# Application Configuration
REACT_APP_API_URL=https://your-domain.com/api
FLASK_ENV=production
FLASK_SECRET_KEY=another_secret_key_for_flask_sessions

# File Upload Configuration
MAX_FILE_SIZE=100MB
ALLOWED_EXTENSIONS=exe,dll,zip,rar,7z,tar,gz,pdf,doc,docx,xls,xlsx,ppt,pptx

# Security Configuration
CORS_ORIGINS=https://your-domain.com
RATE_LIMIT=100
RATE_LIMIT_PERIOD=3600

# ClamAV Configuration
CLAMAV_HOST=clamav
CLAMAV_PORT=3310

# Logging Configuration
LOG_LEVEL=INFO
LOG_FILE=logs/app.log

# Email Configuration (for notifications)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your_email@gmail.com
SMTP_PASSWORD=your_email_password
NOTIFICATION_EMAIL=admin@yourdomain.com
```

### Application Configuration

**Backend configuration (`backend/config.py`):**
```python
import os

class Config:
    SECRET_KEY = os.environ.get('FLASK_SECRET_KEY')
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL')
    REDIS_URL = os.environ.get('REDIS_URL')
    AWS_ACCESS_KEY_ID = os.environ.get('AWS_ACCESS_KEY_ID')
    AWS_SECRET_ACCESS_KEY = os.environ.get('AWS_SECRET_ACCESS_KEY')
    AWS_S3_BUCKET = os.environ.get('AWS_S3_BUCKET')
    VIRUSTOTAL_API_KEY = os.environ.get('VIRUSTOTAL_API_KEY')
    MAX_CONTENT_LENGTH = 100 * 1024 * 1024  # 100MB
```

## Monitoring & Maintenance

### Health Checks

**Manual health check:**
```bash
# Check all services
docker-compose ps

# Check application health
curl http://localhost:5000/api/health

# Check database connection
docker-compose exec backend python -c "
from app import create_app, db
app = create_app()
with app.app_context():
    result = db.session.execute('SELECT 1').scalar()
    print('Database OK' if result == 1 else 'Database Error')
"
```

### Automated Monitoring

**Set up monitoring script:**
```bash
#!/bin/bash
# /opt/scripts/health-check.sh

# Check services
docker-compose ps | grep -q "Up" || {
    echo "Services down, restarting..."
    docker-compose restart
    exit 1
}

# Check application
curl -f http://localhost:5000/api/health || {
    echo "Application unhealthy"
    exit 1
}

echo "All systems healthy"
```

**Add to crontab:**
```bash
# Check every 5 minutes
*/5 * * * * /opt/scripts/health-check.sh >> /var/log/health-check.log 2>&1
```

### Log Management

**View logs:**
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Application logs
tail -f logs/app.log
```

**Log rotation:**
```bash
# Configure logrotate
sudo nano /etc/logrotate.d/cloud-scanner

/opt/cloud-security-scanner/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    postrotate
        docker-compose exec backend kill -USR1 1
    endscript
}
```

### Backup Strategy

**Database backup:**
```bash
#!/bin/bash
# /opt/scripts/backup-db.sh

BACKUP_DIR="/opt/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup
docker-compose exec -T postgres pg_dump -U postgres cloudsecurity | gzip > "$BACKUP_DIR/db_backup_$DATE.sql.gz"

# Upload to S3
aws s3 cp "$BACKUP_DIR/db_backup_$DATE.sql.gz" s3://your-backup-bucket/database/

# Clean old backups (keep 7 days)
find "$BACKUP_DIR" -name "db_backup_*.sql.gz" -mtime +7 -delete
```

**Application backup:**
```bash
#!/bin/bash
# /opt/scripts/backup-app.sh

tar -czf "/opt/backups/app_backup_$(date +%Y%m%d).tar.gz" \
    --exclude='node_modules' \
    --exclude='.git' \
    --exclude='logs' \
    --exclude='uploads' \
    /opt/cloud-security-scanner/
```

### Updates

**Update application:**
```bash
# Pull latest changes
git pull origin main

# Rebuild images
docker-compose build

# Restart services
docker-compose up -d

# Run migrations if needed
docker-compose exec backend python init_db.py check
```

**Update ClamAV signatures:**
```bash
# Manual update
docker-compose exec clamav freshclam

# Automated updates (crontab)
0 */6 * * * docker-compose exec clamav freshclam
```

## Troubleshooting

### Common Issues

#### 1. Services Won't Start

**Check logs:**
```bash
docker-compose logs service_name
```

**Common solutions:**
- Verify environment variables
- Check file permissions
- Ensure sufficient disk space
- Restart Docker daemon

#### 2. Database Connection Issues

**Check database status:**
```bash
docker-compose exec postgres pg_isready -U postgres
```

**Reset database:**
```bash
docker-compose down -v
docker-compose up -d postgres
# Wait for database to start
docker-compose exec backend python init_db.py init
```

#### 3. File Upload Failures

**Check permissions:**
```bash
ls -la uploads/
```

**Fix permissions:**
```bash
sudo chown -R 1000:1000 uploads/
sudo chmod -R 755 uploads/
```

#### 4. ClamAV Scan Timeouts

**Update signatures:**
```bash
docker-compose exec clamav freshclam
```

**Increase timeout:**
```bash
# In .env file
CLAMAV_TIMEOUT=300
```

#### 5. High Memory Usage

**Monitor usage:**
```bash
docker stats
```

**Optimize containers:**
```bash
# Add to docker-compose.yml
deploy:
  resources:
    limits:
      memory: 1G
    reservations:
      memory: 512M
```

### Performance Tuning

#### Database Optimization

**PostgreSQL configuration:**
```bash
# Edit postgresql.conf
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
```

#### Application Optimization

**Backend workers:**
```bash
# In docker-compose.yml for backend
command: gunicorn --bind 0.0.0.0:5000 --workers 4 --timeout 120 app:app
```

**Redis configuration:**
```bash
# redis.conf
maxmemory 256mb
maxmemory-policy allkeys-lru
```

### Emergency Procedures

#### Complete System Recovery

```bash
# Stop all services
docker-compose down

# Backup current state
tar -czf emergency_backup_$(date +%Y%m%d).tar.gz .

# Reset to known good state
git reset --hard HEAD
docker-compose pull
docker-compose up -d

# Restore database from backup
gunzip -c /opt/backups/db_backup_latest.sql.gz | \
docker-compose exec -T postgres psql -U postgres cloudsecurity
```

#### Rollback Deployment

```bash
# Identify last known good commit
git log --oneline -10

# Rollback to specific commit
git checkout commit_hash

# Rebuild and restart
docker-compose build
docker-compose up -d
```

## Support

For deployment support:
- 📧 Email: deployment-support@cloudsecurityscanner.com
- 📚 Documentation: https://docs.cloudsecurityscanner.com/deployment
- 💬 Community: https://community.cloudsecurityscanner.com/deployment
- 🎯 Professional Services: https://cloudsecurityscanner.com/services