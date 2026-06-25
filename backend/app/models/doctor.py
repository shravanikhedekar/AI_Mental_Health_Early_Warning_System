from app import db
from datetime import datetime

class Doctor(db.Model):
    __tablename__ = 'doctors'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    specialty = db.Column(db.String(100), nullable=False)
    qualification = db.Column(db.String(200), nullable=True)
    hospital = db.Column(db.String(200), nullable=False)
    address = db.Column(db.Text, nullable=False)
    city = db.Column(db.String(80), nullable=False)
    phone = db.Column(db.String(30), nullable=False)
    email = db.Column(db.String(120), nullable=True)
    website = db.Column(db.String(200), nullable=True)
    maps_link = db.Column(db.String(500), nullable=True)
    rating = db.Column(db.Float, default=4.5)
    available_days = db.Column(db.String(200), nullable=True)
    timing = db.Column(db.String(100), nullable=True)
    consultation_fee = db.Column(db.String(50), nullable=True)
    # low / moderate / high / all — which risk levels to show for
    risk_levels = db.Column(db.String(50), default='all')
    # anxiety / depression / stress / general
    focus_area = db.Column(db.String(100), default='general')
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'specialty': self.specialty,
            'qualification': self.qualification,
            'hospital': self.hospital,
            'address': self.address,
            'city': self.city,
            'phone': self.phone,
            'email': self.email,
            'website': self.website,
            'maps_link': self.maps_link,
            'rating': self.rating,
            'available_days': self.available_days,
            'timing': self.timing,
            'consultation_fee': self.consultation_fee,
            'risk_levels': self.risk_levels,
            'focus_area': self.focus_area,
        }
