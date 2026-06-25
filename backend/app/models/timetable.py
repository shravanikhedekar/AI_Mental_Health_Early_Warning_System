from app import db
from datetime import datetime

class WellnessTimetable(db.Model):
    __tablename__ = 'wellness_timetables'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    week_start = db.Column(db.Date, nullable=False)
    risk_level = db.Column(db.String(20), nullable=False)
    # JSON string of the full 7-day plan
    plan = db.Column(db.Text, nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        return {
            'id': self.id,
            'user_id': self.user_id,
            'week_start': self.week_start.isoformat(),
            'risk_level': self.risk_level,
            'plan': json.loads(self.plan) if self.plan else [],
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
