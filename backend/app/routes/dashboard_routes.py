from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.assessment import Assessment
from app.models.mood_journal import MoodEntry, JournalEntry
from app.models.user import User
from datetime import datetime, timedelta
from sqlalchemy import func

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_dashboard_stats():
    try:
        user_id = int(get_jwt_identity())

        # Assessment stats
        assessments = Assessment.query.filter_by(user_id=user_id).all()
        total_assessments = len(assessments)
        latest_assessment = Assessment.query.filter_by(user_id=user_id).order_by(
            Assessment.created_at.desc()
        ).first()

        # Risk distribution
        risk_counts = {'low': 0, 'moderate': 0, 'high': 0}
        for a in assessments:
            risk_counts[a.risk_level] = risk_counts.get(a.risk_level, 0) + 1

        # Mood stats (last 30 days)
        since = datetime.utcnow() - timedelta(days=30)
        recent_moods = MoodEntry.query.filter(
            MoodEntry.user_id == user_id,
            MoodEntry.created_at >= since
        ).all()

        avg_mood = sum(m.mood_score for m in recent_moods) / len(recent_moods) if recent_moods else 0

        # Journal count
        journal_count = JournalEntry.query.filter_by(user_id=user_id).count()

        # Last 7 assessments for trend chart
        recent_assessments = Assessment.query.filter_by(user_id=user_id).order_by(
            Assessment.created_at.desc()
        ).limit(7).all()
        recent_assessments.reverse()

        assessment_trend = [{
            'date': a.created_at.strftime('%m/%d'),
            'anxiety': a.anxiety_score,
            'depression': a.depression_score,
            'stress': a.stress_score,
            'total': a.total_score,
            'risk': a.risk_level
        } for a in recent_assessments]

        # Mood trend (last 14 days)
        mood_trend = [{
            'date': m.created_at.strftime('%m/%d'),
            'score': m.mood_score,
            'label': m.mood_label
        } for m in MoodEntry.query.filter(
            MoodEntry.user_id == user_id,
            MoodEntry.created_at >= datetime.utcnow() - timedelta(days=14)
        ).order_by(MoodEntry.created_at.asc()).all()]

        return jsonify({
            'stats': {
                'total_assessments': total_assessments,
                'latest_risk': latest_assessment.risk_level if latest_assessment else 'none',
                'latest_assessment_date': latest_assessment.created_at.isoformat() if latest_assessment else None,
                'risk_distribution': risk_counts,
                'avg_mood': round(avg_mood, 1),
                'total_moods': len(recent_moods),
                'journal_count': journal_count,
            },
            'assessment_trend': assessment_trend,
            'mood_trend': mood_trend
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/emergency-check', methods=['GET'])
@jwt_required()
def emergency_check():
    try:
        user_id = int(get_jwt_identity())
        latest = Assessment.query.filter_by(user_id=user_id).order_by(
            Assessment.created_at.desc()
        ).first()

        is_high_risk = latest and latest.risk_level == 'high'
        user = User.query.get(user_id)

        return jsonify({
            'is_high_risk': is_high_risk,
            'latest_risk': latest.risk_level if latest else 'none',
            'emergency_contact': user.emergency_contact if user else None,
            'emergency_phone': user.emergency_phone if user else None
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
