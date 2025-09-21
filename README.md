# 🛡️ File Scanner

A modern file security analysis platform with malware detection and threat intelligence.

![File Scanner](https://img.shields.io/badge/File-Scanner-red?style=for-the-badge&logo=shield)
![Docker](https://img.shields.io/badge/Docker-Ready-blue?style=for-the-badge&logo=docker)
![React](https://img.shields.io/badge/React-18.0-blue?style=for-the-badge&logo=react)
![Flask](https://img.shields.io/badge/Flask-Latest-green?style=for-the-badge&logo=flask)

## ⚡ Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com/A-Sakthi/File-Scanner-Cloud.git
   cd File-Scanner-Cloud
   ```

2. **Set up environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys
   ```

3. **Run with Docker:**
   ```bash
   docker-compose up -d
   ```

4. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🔧 Features

- **File Scanning** with ClamAV antivirus engine
- **Threat Intelligence** via VirusTotal API
- **Real-time Dashboard** with scan results
- **Secure Storage** with AWS S3 integration
- **Modern UI** with drag-and-drop upload

## 🏗️ Tech Stack

- **Frontend:** React + TypeScript + Tailwind CSS
- **Backend:** Flask + PostgreSQL + Redis
- **Scanner:** ClamAV + VirusTotal API
- **Deployment:** Docker + Nginx

## 📁 Project Structure

```
file-scanner/
├── backend/          # Flask API server
├── frontend/         # React application
├── scanner/          # ClamAV scanner service
├── docker-compose.yml
└── README.md
```

## 🔐 Environment Setup

Copy `.env.example` to `.env` and update:

```bash
# Required for production
VIRUSTOTAL_API_KEY=your_api_key_here
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret

# Database credentials
DB_PASSWORD=your_secure_password
REDIS_PASSWORD=your_redis_password
```

## 🚀 Deployment

### Local Development
```bash
docker-compose up -d
```

### Production
1. Update environment variables in `.env`
2. Configure SSL certificates
3. Set up domain and DNS
4. Deploy with production settings

## 🛠️ Development

### Backend Development
```bash
cd backend
pip install -r requirements.txt
python run.py
```

### Frontend Development
```bash
cd frontend
npm install
npm start
```

## 📚 API Documentation

See [API_DOCS.md](API_DOCS.md) for complete API reference.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

Built with ❤️ for cybersecurity professionals