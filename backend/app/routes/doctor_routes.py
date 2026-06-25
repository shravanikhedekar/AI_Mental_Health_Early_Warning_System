from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.doctor import Doctor
from app.models.assessment import Assessment

doctor_bp = Blueprint('doctors', __name__)

@doctor_bp.route('/list', methods=['GET'])
@jwt_required()
def get_doctors():
    try:
        user_id = int(get_jwt_identity())
        latest = Assessment.query.filter_by(user_id=user_id).order_by(
            Assessment.created_at.desc()
        ).first()
        risk_level = latest.risk_level if latest else 'low'

        doctors = Doctor.query.filter(
            Doctor.is_active == True,
            Doctor.risk_levels.in_([risk_level, 'all'])
        ).all()

        return jsonify({
            'doctors': [d.to_dict() for d in doctors],
            'risk_level': risk_level
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@doctor_bp.route('/by-risk/<risk_level>', methods=['GET'])
@jwt_required()
def get_doctors_by_risk(risk_level):
    try:
        if risk_level not in ['low', 'moderate', 'high', 'all']:
            return jsonify({'error': 'Invalid risk level'}), 400

        doctors = Doctor.query.filter(
            Doctor.is_active == True,
            Doctor.risk_levels.in_([risk_level, 'all'])
        ).all()

        return jsonify({'doctors': [d.to_dict() for d in doctors], 'risk_level': risk_level}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@doctor_bp.route('/all', methods=['GET'])
@jwt_required()
def get_all_doctors():
    try:
        doctors = Doctor.query.filter_by(is_active=True).all()
        return jsonify({'doctors': [d.to_dict() for d in doctors]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@doctor_bp.route('/<int:doctor_id>', methods=['GET'])
@jwt_required()
def get_doctor(doctor_id):
    try:
        doctor = Doctor.query.get(doctor_id)
        if not doctor:
            return jsonify({'error': 'Doctor not found'}), 404
        return jsonify({'doctor': doctor.to_dict()}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
