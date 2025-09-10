from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_cors import CORS
from datetime import datetime, timedelta
from dotenv import load_dotenv
import os
import uuid
import hashlib
import secrets

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Configuration
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///time_tracking.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'jwt-secret-string-change-in-production'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)
# Enable testing seed endpoints when env var is set
app.config['ALLOW_TEST_SEED'] = os.getenv('ALLOW_TEST_SEED', '0') == '1'

# Email configuration
app.config['FRONTEND_URL'] = os.getenv('FRONTEND_URL', 'http://localhost:3000')
app.config['MAIL_USERNAME'] = os.getenv('MAIL_USERNAME', '')
app.config['MAIL_PASSWORD'] = os.getenv('MAIL_PASSWORD', '')
app.config['MAIL_DEFAULT_SENDER'] = os.getenv('MAIL_DEFAULT_SENDER', 'noreply@timetracker.com')

# Import models first
from models import db, Employee, Project, Task, TimeEntry, Screenshot
from email_service import EmailService

# Initialize extensions
db.init_app(app)
jwt = JWTManager(app)
email_service = EmailService(app)

# Import routes
from routes import register_blueprints

# Add a simple health check route
@app.route('/')
def health_check():
    return jsonify({'status': 'ok', 'message': 'Time Tracker API is running'}), 200

# Register blueprints
register_blueprints(app)

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=int(os.getenv('PORT', '5001')))