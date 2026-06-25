from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.assessment import Assessment
from app.models.user import User
from app.ml.train_model import predict_risk
import json

assessment_bp = Blueprint('assessment', __name__)

QUESTIONS = {
    'anxiety': [
        {"id": "a1", "text": "Feeling nervous, anxious, or on edge", "category": "anxiety"},
        {"id": "a2", "text": "Not being able to stop or control worrying", "category": "anxiety"},
        {"id": "a3", "text": "Worrying too much about different things", "category": "anxiety"},
        {"id": "a4", "text": "Trouble relaxing", "category": "anxiety"},
        {"id": "a5", "text": "Being so restless that it is hard to sit still", "category": "anxiety"},
        {"id": "a6", "text": "Becoming easily annoyed or irritable", "category": "anxiety"},
        {"id": "a7", "text": "Feeling afraid as if something awful might happen", "category": "anxiety"},
    ],
    'depression': [
        {"id": "d1", "text": "Little interest or pleasure in doing things", "category": "depression"},
        {"id": "d2", "text": "Feeling down, depressed, or hopeless", "category": "depression"},
        {"id": "d3", "text": "Trouble falling or staying asleep, or sleeping too much", "category": "depression"},
        {"id": "d4", "text": "Feeling tired or having little energy", "category": "depression"},
        {"id": "d5", "text": "Poor appetite or overeating", "category": "depression"},
        {"id": "d6", "text": "Feeling bad about yourself or that you are a failure", "category": "depression"},
        {"id": "d7", "text": "Trouble concentrating on things", "category": "depression"},
        {"id": "d8", "text": "Moving or speaking so slowly that others could have noticed", "category": "depression"},
        {"id": "d9", "text": "Thoughts that you would be better off dead or of hurting yourself", "category": "depression"},
    ],
    'stress': [
        {"id": "s1", "text": "Been upset because of something unexpected happening", "category": "stress"},
        {"id": "s2", "text": "Felt unable to control important things in your life", "category": "stress"},
        {"id": "s3", "text": "Felt nervous and stressed", "category": "stress"},
        {"id": "s4", "text": "Felt difficulties were piling up so high you could not overcome them", "category": "stress"},
        {"id": "s5", "text": "Been able to control irritations in your life", "category": "stress"},
        {"id": "s6", "text": "Felt that things were going your way", "category": "stress"},
        {"id": "s7", "text": "Been angered because of things that happened out of your control", "category": "stress"},
        {"id": "s8", "text": "Felt on top of difficulties", "category": "stress"},
        {"id": "s9", "text": "Had trouble sleeping due to worry", "category": "stress"},
        {"id": "s10", "text": "Had trouble focusing due to stress", "category": "stress"},
    ]
}

@assessment_bp.route('/questions', methods=['GET'])
@jwt_required()
def get_questions():
    return jsonify({'questions': QUESTIONS}), 200


@assessment_bp.route('/submit', methods=['POST'])
@jwt_required()
def submit_assessment():
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()

        responses = data.get('responses', {})
        sleep_hours = data.get('sleep_hours', 7)
        energy_level = data.get('energy_level', 5)

        # Calculate scores (0-3 scale per question)
        anxiety_score = sum(int(responses.get(q['id'], 0)) for q in QUESTIONS['anxiety'])
        depression_score = sum(int(responses.get(q['id'], 0)) for q in QUESTIONS['depression'])
        stress_score = sum(int(responses.get(q['id'], 0)) for q in QUESTIONS['stress'])
        total_score = anxiety_score + depression_score + stress_score

        # ML Prediction
        ml_risk, ml_confidence = predict_risk(
            anxiety_score, depression_score, stress_score, sleep_hours, energy_level
        )

        # Rule-based risk
        max_possible = (7 + 9 + 10) * 3  # 78
        pct = (total_score / max_possible) * 100
        if pct < 30:
            rule_risk = 'low'
        elif pct < 60:
            rule_risk = 'moderate'
        else:
            rule_risk = 'high'

        final_risk = ml_risk

        assessment = Assessment(
            user_id=user_id,
            anxiety_score=anxiety_score,
            depression_score=depression_score,
            stress_score=stress_score,
            total_score=total_score,
            risk_level=final_risk,
            ml_prediction=ml_risk,
            ml_confidence=ml_confidence,
            responses=json.dumps(responses)
        )
        db.session.add(assessment)
        db.session.commit()

        # Emergency alert check
        alert_triggered = False
        if final_risk == 'high':
            user = User.query.get(user_id)
            assessment.alert_sent = True
            db.session.commit()
            alert_triggered = True

        return jsonify({
            'message': 'Assessment submitted',
            'assessment': assessment.to_dict(),
            'alert_triggered': alert_triggered,
            'summary': {
                'anxiety_score': anxiety_score,
                'depression_score': depression_score,
                'stress_score': stress_score,
                'total_score': total_score,
                'risk_level': final_risk,
                'ml_confidence': round(ml_confidence * 100, 1)
            }
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@assessment_bp.route('/history', methods=['GET'])
@jwt_required()
def get_history():
    try:
        user_id = int(get_jwt_identity())
        assessments = Assessment.query.filter_by(user_id=user_id).order_by(
            Assessment.created_at.desc()
        ).limit(20).all()
        return jsonify({'assessments': [a.to_dict() for a in assessments]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@assessment_bp.route('/<int:assessment_id>', methods=['GET'])
@jwt_required()
def get_assessment(assessment_id):
    try:
        user_id = int(get_jwt_identity())
        assessment = Assessment.query.filter_by(id=assessment_id, user_id=user_id).first()
        if not assessment:
            return jsonify({'error': 'Assessment not found'}), 404
        return jsonify({'assessment': assessment.to_dict()}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
