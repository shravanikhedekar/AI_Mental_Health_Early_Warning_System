from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.mood_journal import MoodEntry
from datetime import datetime, timedelta

mood_bp = Blueprint('mood', __name__)

MOOD_LABELS = {
    1: 'Terrible', 2: 'Very Bad', 3: 'Bad', 4: 'Below Average',
    5: 'Average', 6: 'Okay', 7: 'Good', 8: 'Very Good',
    9: 'Excellent', 10: 'Amazing'
}

@mood_bp.route('/add', methods=['POST'])
@jwt_required()
def add_mood():
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()

        mood_score = data.get('mood_score')
        if mood_score is None or not (1 <= int(mood_score) <= 10):
            return jsonify({'error': 'Mood score must be between 1 and 10'}), 400

        mood = MoodEntry(
            user_id=user_id,
            mood_score=int(mood_score),
            mood_label=data.get('mood_label', MOOD_LABELS.get(int(mood_score), 'Unknown')),
            energy_level=data.get('energy_level'),
            sleep_hours=data.get('sleep_hours'),
            notes=data.get('notes', '')
        )
        db.session.add(mood)
        db.session.commit()

        return jsonify({'message': 'Mood entry added', 'mood': mood.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@mood_bp.route('/history', methods=['GET'])
@jwt_required()
def get_mood_history():
    try:
        user_id = int(get_jwt_identity())
        days = int(request.args.get('days', 30))
        since = datetime.utcnow() - timedelta(days=days)

        moods = MoodEntry.query.filter(
            MoodEntry.user_id == user_id,
            MoodEntry.created_at >= since
        ).order_by(MoodEntry.created_at.asc()).all()

        return jsonify({'moods': [m.to_dict() for m in moods]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@mood_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_mood_stats():
    try:
        user_id = int(get_jwt_identity())
        moods = MoodEntry.query.filter_by(user_id=user_id).all()

        if not moods:
            return jsonify({'stats': {'average': 0, 'total': 0, 'trend': 'neutral'}}), 200

        scores = [m.mood_score for m in moods]
        avg = sum(scores) / len(scores)

        recent = scores[-7:] if len(scores) >= 7 else scores
        older = scores[-14:-7] if len(scores) >= 14 else []

        trend = 'neutral'
        if older and sum(recent) / len(recent) > sum(older) / len(older):
            trend = 'improving'
        elif older and sum(recent) / len(recent) < sum(older) / len(older):
            trend = 'declining'

        return jsonify({
            'stats': {
                'average': round(avg, 1),
                'total': len(moods),
                'highest': max(scores),
                'lowest': min(scores),
                'trend': trend
            }
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@mood_bp.route('/<int:mood_id>', methods=['DELETE'])
@jwt_required()
def delete_mood(mood_id):
    try:
        user_id = int(get_jwt_identity())
        mood = MoodEntry.query.filter_by(id=mood_id, user_id=user_id).first()
        if not mood:
            return jsonify({'error': 'Entry not found'}), 404
        db.session.delete(mood)
        db.session.commit()
        return jsonify({'message': 'Mood entry deleted'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
