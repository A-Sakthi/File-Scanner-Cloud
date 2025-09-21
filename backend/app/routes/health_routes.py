from flask import Blueprint, jsonify
from datetime import datetime
import os
import logging

health_bp = Blueprint('health', __name__)

@health_bp.route('', methods=['GET'])
def health_check():
    """
    Health check endpoint.
    
    Returns:
        JSON response with system health status
    """
    try:
        from app import db
        
        # Check database connectivity
        db_healthy = True
        try:
            db.session.execute('SELECT 1').scalar()
        except Exception as e:
            db_healthy = False
            logging.error(f"Database health check failed: {e}")
        
        # Check file system access
        fs_healthy = True
        try:
            from flask import current_app
            upload_folder = current_app.config.get('UPLOAD_FOLDER', '/tmp')
            test_file = os.path.join(upload_folder, 'health_check.tmp')
            
            # Try to write and read a test file
            with open(test_file, 'w') as f:
                f.write('health_check')
            
            with open(test_file, 'r') as f:
                content = f.read()
                if content != 'health_check':
                    fs_healthy = False
            
            # Clean up test file
            if os.path.exists(test_file):
                os.remove(test_file)
                
        except Exception as e:
            fs_healthy = False
            logging.error(f"File system health check failed: {e}")
        
        # Overall health status
        overall_healthy = db_healthy and fs_healthy
        status_code = 200 if overall_healthy else 503
        
        return jsonify({
            'status': 'healthy' if overall_healthy else 'unhealthy',
            'timestamp': datetime.utcnow().isoformat(),
            'components': {
                'database': 'healthy' if db_healthy else 'unhealthy',
                'filesystem': 'healthy' if fs_healthy else 'unhealthy'
            },
            'version': '2.1.0',
            'environment': os.environ.get('FLASK_ENV', 'development')
        }), status_code
        
    except Exception as e:
        logging.error(f"Health check failed: {e}")
        return jsonify({
            'status': 'unhealthy',
            'timestamp': datetime.utcnow().isoformat(),
            'error': 'Health check failed'
        }), 503

@health_bp.route('/ready', methods=['GET'])
def readiness_check():
    """
    Readiness check endpoint for Kubernetes/container orchestration.
    
    Returns:
        JSON response indicating if the service is ready to accept requests
    """
    try:
        from app import db
        from app.models.scan_models import ScanRecord
        
        # Check if database is accessible and migrations are applied
        try:
            # Try to query the main table to ensure schema is ready
            ScanRecord.query.limit(1).first()
            db_ready = True
        except Exception as e:
            db_ready = False
            logging.error(f"Database readiness check failed: {e}")
        
        # Check if required environment variables are set
        required_env_vars = ['SECRET_KEY']
        env_ready = all(os.environ.get(var) for var in required_env_vars)
        
        overall_ready = db_ready and env_ready
        status_code = 200 if overall_ready else 503
        
        return jsonify({
            'ready': overall_ready,
            'timestamp': datetime.utcnow().isoformat(),
            'checks': {
                'database': db_ready,
                'environment': env_ready
            }
        }), status_code
        
    except Exception as e:
        logging.error(f"Readiness check failed: {e}")
        return jsonify({
            'ready': False,
            'timestamp': datetime.utcnow().isoformat(),
            'error': 'Readiness check failed'
        }), 503

@health_bp.route('/live', methods=['GET'])
def liveness_check():
    """
    Liveness check endpoint for Kubernetes/container orchestration.
    
    Returns:
        JSON response indicating if the service is alive
    """
    try:
        return jsonify({
            'alive': True,
            'timestamp': datetime.utcnow().isoformat(),
            'uptime': 'Service is running'
        }), 200
        
    except Exception as e:
        logging.error(f"Liveness check failed: {e}")
        return jsonify({
            'alive': False,
            'timestamp': datetime.utcnow().isoformat(),
            'error': 'Liveness check failed'
        }), 503