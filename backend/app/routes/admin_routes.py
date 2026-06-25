from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.assessment import Assessment
from app.models.mood_journal import MoodEntry, JournalEntry
from datetime import datetime, timedelta

admin_bp = Blueprint('admin', __name__)

def require_admin():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user or not user.is_admin:
        return None, user
    return user_id, user

@admin_bp.route('/users', methods=['GET'])
@jwt_required()
def get_all_users():
    try:
        admin_id, admin = require_admin()
        if not admin or not admin.is_admin:
            return jsonify({'error': 'Admin access required'}), 403

        users = User.query.all()
        return jsonify({'users': [u.to_dict() for u in users]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@admin_bp.route('/assessments', methods=['GET'])
@jwt_required()
def get_all_assessments():
    try:
        admin_id, admin = require_admin()
        if not admin or not admin.is_admin:
            return jsonify({'error': 'Admin access required'}), 403

        assessments = Assessment.query.order_by(Assessment.created_at.desc()).limit(50).all()
        result = []
        for a in assessments:
            d = a.to_dict()
            user = User.query.get(a.user_id)
            d['username'] = user.username if user else 'Unknown'
            result.append(d)

        return jsonify({'assessments': result}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@admin_bp.route('/risk-report', methods=['GET'])
@jwt_required()
def get_risk_report():
    try:
        admin_id, admin = require_admin()
        if not admin or not admin.is_admin:
            return jsonify({'error': 'Admin access required'}), 403

        high_risk = Assessment.query.filter_by(risk_level='high').count()
        moderate_risk = Assessment.query.filter_by(risk_level='moderate').count()
        low_risk = Assessment.query.filter_by(risk_level='low').count()
        total = high_risk + moderate_risk + low_risk

        # Recent high risk users
        recent_high = Assessment.query.filter_by(risk_level='high').order_by(
            Assessment.created_at.desc()
        ).limit(10).all()

        high_risk_users = []
        for a in recent_high:
            user = User.query.get(a.user_id)
            if user:
                high_risk_users.append({
                    'username': user.username,
                    'email': user.email,
                    'assessment_date': a.created_at.isoformat(),
                    'total_score': a.total_score,
                    'emergency_contact': user.emergency_contact
                })

        return jsonify({
            'report': {
                'total_assessments': total,
                'high_risk': high_risk,
                'moderate_risk': moderate_risk,
                'low_risk': low_risk,
                'high_risk_users': high_risk_users
            }
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_admin_stats():
    try:
        admin_id, admin = require_admin()
        if not admin or not admin.is_admin:
            return jsonify({'error': 'Admin access required'}), 403

        total_users = User.query.count()
        total_assessments = Assessment.query.count()
        total_moods = MoodEntry.query.count()
        total_journals = JournalEntry.query.count()

        # This week's activity
        week_ago = datetime.utcnow() - timedelta(days=7)
        new_users = User.query.filter(User.created_at >= week_ago).count()
        new_assessments = Assessment.query.filter(Assessment.created_at >= week_ago).count()

        return jsonify({
            'stats': {
                'total_users': total_users,
                'total_assessments': total_assessments,
                'total_moods': total_moods,
                'total_journals': total_journals,
                'new_users_this_week': new_users,
                'new_assessments_this_week': new_assessments
            }
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
