from app import create_app, db
import os

# Create Flask application
app = create_app(os.getenv('FLASK_ENV', 'development'))

def init_db():
    """Initialize database tables."""
    with app.app_context():
        try:
            db.create_all()
            print("Database tables created successfully")
        except Exception as e:
            print(f"Error creating database tables: {e}")

if __name__ == '__main__':
    # Initialize database when running directly
    init_db()
    
    # Run the application
    app.run(
        host='0.0.0.0',
        port=int(os.environ.get('PORT', 5000)),
        debug=app.config.get('DEBUG', False)
    )