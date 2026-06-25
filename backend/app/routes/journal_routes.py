from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.mood_journal import JournalEntry

journal_bp = Blueprint('journal', __name__)

@journal_bp.route('/add', methods=['POST'])
@jwt_required()
def add_journal():
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()

        if not data.get('title') or not data.get('content'):
            return jsonify({'error': 'Title and content are required'}), 400

        entry = JournalEntry(
            user_id=user_id,
            title=data['title'],
            content=data['content'],
            mood_tag=data.get('mood_tag', ''),
            is_private=data.get('is_private', True)
        )
        db.session.add(entry)
        db.session.commit()

        return jsonify({'message': 'Journal entry added', 'entry': entry.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@journal_bp.route('/list', methods=['GET'])
@jwt_required()
def list_journals():
    try:
        user_id = int(get_jwt_identity())
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 10))

        entries = JournalEntry.query.filter_by(user_id=user_id).order_by(
            JournalEntry.created_at.desc()
        ).paginate(page=page, per_page=per_page, error_out=False)

        return jsonify({
            'entries': [e.to_dict() for e in entries.items],
            'total': entries.total,
            'pages': entries.pages,
            'current_page': page
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@journal_bp.route('/<int:entry_id>', methods=['GET'])
@jwt_required()
def get_journal(entry_id):
    try:
        user_id = int(get_jwt_identity())
        entry = JournalEntry.query.filter_by(id=entry_id, user_id=user_id).first()
        if not entry:
            return jsonify({'error': 'Journal entry not found'}), 404
        return jsonify({'entry': entry.to_dict()}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@journal_bp.route('/<int:entry_id>', methods=['PUT'])
@jwt_required()
def update_journal(entry_id):
    try:
        user_id = int(get_jwt_identity())
        entry = JournalEntry.query.filter_by(id=entry_id, user_id=user_id).first()
        if not entry:
            return jsonify({'error': 'Journal entry not found'}), 404

        data = request.get_json()
        for field in ['title', 'content', 'mood_tag', 'is_private']:
            if field in data:
                setattr(entry, field, data[field])

        db.session.commit()
        return jsonify({'message': 'Journal updated', 'entry': entry.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@journal_bp.route('/<int:entry_id>', methods=['DELETE'])
@jwt_required()
def delete_journal(entry_id):
    try:
        user_id = int(get_jwt_identity())
        entry = JournalEntry.query.filter_by(id=entry_id, user_id=user_id).first()
        if not entry:
            return jsonify({'error': 'Journal entry not found'}), 404
        db.session.delete(entry)
        db.session.commit()
        return jsonify({'message': 'Journal entry deleted'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
