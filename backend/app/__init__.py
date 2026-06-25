from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
import os

load_dotenv()

db = SQLAlchemy()
bcrypt = Bcrypt()
jwt = JWTManager()

def create_app():
    app = Flask(__name__)

    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'jwt-secret-key-change-in-production')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv(
        'DATABASE_URL',
        'mysql+pymysql://root:root@localhost:3306/mental_health_db'
    )
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = 86400

    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)
    CORS(app, origins=["http://localhost:5173", "http://localhost:3000"], supports_credentials=True)

    from app.routes.auth_routes import auth_bp
    from app.routes.assessment_routes import assessment_bp
    from app.routes.mood_routes import mood_bp
    from app.routes.journal_routes import journal_bp
    from app.routes.dashboard_routes import dashboard_bp
    from app.routes.admin_routes import admin_bp
    from app.routes.recommendation_routes import recommendation_bp
    from app.routes.doctor_routes import doctor_bp
    from app.routes.timetable_routes import timetable_bp
    from app.routes.chatbot_routes import chatbot_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(assessment_bp, url_prefix='/api/assessment')
    app.register_blueprint(mood_bp, url_prefix='/api/mood')
    app.register_blueprint(journal_bp, url_prefix='/api/journal')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(recommendation_bp, url_prefix='/api/recommendations')
    app.register_blueprint(doctor_bp, url_prefix='/api/doctors')
    app.register_blueprint(timetable_bp, url_prefix='/api/timetable')
    app.register_blueprint(chatbot_bp, url_prefix='/api/chatbot')

    with app.app_context():
        db.create_all()
        from app.ml.train_model import train_and_save_model
        train_and_save_model()
        from app.utils.seed_doctors import seed_doctors
        seed_doctors()

    return app
