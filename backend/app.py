from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_cors import CORS
from datetime import datetime, timedelta
import os
import uuid
import hashlib
import secrets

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

# Import models first
from models import db, Employee, Project, Task, TimeEntry, Screenshot

# Initialize extensions
db.init_app(app)
jwt = JWTManager(app)

# Import routes
from routes import register_blueprints

# Register blueprints
register_blueprints(app)

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=int(os.getenv('PORT', '5001')))