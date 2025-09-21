# Cloud Security Scanner - Manual Setup Guide

## Prerequisites Installation

### 1. Install Python 3.9+
- Download from: https://www.python.org/downloads/
- During installation, check "Add Python to PATH"
- Verify: `python --version`

### 2. Install Node.js 18+
- Download from: https://nodejs.org/
- Choose LTS version
- Verify: `node --version` and `npm --version`

### 3. Install PostgreSQL
- Download from: https://www.postgresql.org/download/
- Remember the password you set for 'postgres' user
- Default port: 5432

### 4. Install Redis (Optional - for caching)
- Download from: https://github.com/microsoftarchive/redis/releases
- Or use Redis Cloud: https://redis.com/

## Setup Steps

### Backend Setup
```powershell
cd backend
python -m pip install --upgrade pip
pip install -r requirements.txt

# Configure database (update .env file with your PostgreSQL details)
# DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/cloudsecurity

# Create database
python init_db.py init

# Run backend
python app.py
```

### Frontend Setup
```powershell
cd frontend
npm install
npm start
```

### Database Setup
```sql
-- Connect to PostgreSQL and create database
CREATE DATABASE cloudsecurity;
```

## Running the Application

1. Start PostgreSQL service
2. Start Redis (if installed)
3. Run backend: `cd backend && python app.py`
4. Run frontend: `cd frontend && npm start`
5. Access: http://localhost:3000

## Notes
- Backend runs on port 5000
- Frontend runs on port 3000
- Database on port 5432
- File scanning requires ClamAV (complex to install on Windows)
- For full functionality, Docker setup is recommended