from app import db
from datetime import datetime

class Assessment(db.Model):
    __tablename__ = 'assessments'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)

    # Anxiety scores (PHQ-7 inspired)
    anxiety_score = db.Column(db.Float, nullable=False, default=0)
    # Depression scores (PHQ-9 inspired)
    depression_score = db.Column(db.Float, nullable=False, default=0)
    # Stress scores (PSS-10 inspired)
    stress_score = db.Column(db.Float, nullable=False, default=0)

    # Overall scores
    total_score = db.Column(db.Float, nullable=False, default=0)
    risk_level = db.Column(db.String(20), nullable=False, default='low')  # low, moderate, high
    ml_prediction = db.Column(db.String(20), nullable=True)
    ml_confidence = db.Column(db.Float, nullable=True)

    # Individual question responses stored as JSON string
    responses = db.Column(db.Text, nullable=True)

    # Alert sent flag
    alert_sent = db.Column(db.Boolean, default=False)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        return {
            'id': self.id,
            'user_id': self.user_id,
            'anxiety_score': self.anxiety_score,
            'depression_score': self.depression_score,
            'stress_score': self.stress_score,
            'total_score': self.total_score,
            'risk_level': self.risk_level,
            'ml_prediction': self.ml_prediction,
            'ml_confidence': self.ml_confidence,
            'responses': json.loads(self.responses) if self.responses else {},
            'alert_sent': self.alert_sent,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
