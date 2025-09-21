"""
Database initialization and migration script.

This script creates the database tables and sets up initial data.
"""

import os
import sys

# Add the backend directory to the Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app, db
from app.models.scan_models import ScanRecord, ThreatIntelligence, SystemMetrics

def init_database():
    """Initialize database with tables."""
    print("🗄️  Initializing database...")
    
    # Create Flask app
    app = create_app()
    
    with app.app_context():
        # Create all tables
        print("📋 Creating database tables...")
        db.create_all()
        
        # Verify tables were created
        inspector = db.inspect(db.engine)
        tables = inspector.get_table_names()
        
        expected_tables = ['scan_records', 'threat_intelligence', 'system_metrics']
        
        for table in expected_tables:
            if table in tables:
                print(f"✅ Table '{table}' created successfully")
            else:
                print(f"❌ Table '{table}' not found")
                return False
        
        # Add initial system metrics
        print("📊 Adding initial system metrics...")
        
        try:
            # Remove existing metrics to avoid duplicates
            db.session.query(SystemMetrics).delete()
            
            # Add startup metrics
            startup_metrics = [
                SystemMetrics(
                    metric_name='system.startup',
                    metric_value=1.0,
                    metric_type='counter',
                    tags={'component': 'database', 'action': 'initialized'}
                ),
                SystemMetrics(
                    metric_name='database.tables_created',
                    metric_value=len(expected_tables),
                    metric_type='gauge',
                    tags={'operation': 'migration'}
                )
            ]
            
            for metric in startup_metrics:
                db.session.add(metric)
            
            db.session.commit()
            print("✅ Initial metrics added successfully")
            
        except Exception as e:
            print(f"⚠️  Warning: Could not add initial metrics: {e}")
            db.session.rollback()
        
        print("🎉 Database initialization completed successfully!")
        return True

def reset_database():
    """Reset database by dropping and recreating all tables."""
    print("🗑️  Resetting database...")
    
    app = create_app()
    
    with app.app_context():
        # Drop all tables
        print("🧹 Dropping existing tables...")
        db.drop_all()
        
        # Recreate tables
        print("🏗️  Recreating tables...")
        db.create_all()
        
        print("🔄 Database reset completed!")
        return True

def check_database():
    """Check database connectivity and table status."""
    print("🔍 Checking database status...")
    
    app = create_app()
    
    with app.app_context():
        try:
            # Test database connection
            result = db.session.execute('SELECT 1').scalar()
            if result == 1:
                print("✅ Database connection successful")
            else:
                print("❌ Database connection test failed")
                return False
            
            # Check tables
            inspector = db.inspect(db.engine)
            tables = inspector.get_table_names()
            
            expected_tables = ['scan_records', 'threat_intelligence', 'system_metrics']
            
            print(f"📋 Found {len(tables)} tables in database:")
            for table in tables:
                print(f"  - {table}")
            
            missing_tables = [t for t in expected_tables if t not in tables]
            if missing_tables:
                print(f"❌ Missing tables: {missing_tables}")
                return False
            
            # Check record counts
            scan_count = ScanRecord.query.count()
            intel_count = ThreatIntelligence.query.count()
            metrics_count = SystemMetrics.query.count()
            
            print(f"📊 Database statistics:")
            print(f"  - Scan records: {scan_count}")
            print(f"  - Threat intelligence records: {intel_count}")
            print(f"  - System metrics: {metrics_count}")
            
            print("✅ Database check completed successfully!")
            return True
            
        except Exception as e:
            print(f"❌ Database check failed: {e}")
            return False

if __name__ == '__main__':
    import argparse
    
    parser = argparse.ArgumentParser(description='Database management script')
    parser.add_argument('action', choices=['init', 'reset', 'check'], 
                       help='Action to perform: init (initialize), reset (drop and recreate), check (verify status)')
    
    args = parser.parse_args()
    
    if args.action == 'init':
        success = init_database()
    elif args.action == 'reset':
        confirm = input("⚠️  This will delete all data! Are you sure? (yes/no): ")
        if confirm.lower() == 'yes':
            success = reset_database()
        else:
            print("❌ Operation cancelled")
            success = False
    elif args.action == 'check':
        success = check_database()
    
    sys.exit(0 if success else 1)