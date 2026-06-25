from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.assessment import Assessment

recommendation_bp = Blueprint('recommendations', __name__)

RECOMMENDATIONS = {
    'low': {
        'meditation': [
            {"title": "5-Min Morning Breathing", "desc": "Inhale 4 counts, hold 4, exhale 4. Repeat 5 times each morning.", "link": "https://www.youtube.com/results?search_query=5+minute+morning+meditation", "duration": "5 min", "icon": "🌬️"},
            {"title": "Body Scan Before Sleep", "desc": "Relax each body part from toes to head before sleeping.", "link": "https://www.youtube.com/results?search_query=body+scan+meditation+sleep", "duration": "10 min", "icon": "🧘"},
            {"title": "Headspace App Basics", "desc": "Complete the free beginner mindfulness course on Headspace.", "link": "https://www.headspace.com", "duration": "10 min/day", "icon": "📱"},
            {"title": "4-7-8 Breathing Technique", "desc": "Inhale 4, hold 7, exhale 8. Calms the nervous system instantly.", "link": "https://www.youtube.com/results?search_query=4-7-8+breathing+technique", "duration": "5 min", "icon": "🌿"},
        ],
        'sleep': [
            {"title": "Set a Fixed Sleep Schedule", "desc": "Sleep and wake at the same time daily, even weekends.", "link": "https://www.sleepfoundation.org/sleep-hygiene", "duration": "Ongoing", "icon": "🌙"},
            {"title": "No Screens 30 Min Before Bed", "desc": "Blue light suppresses melatonin. Stop screens at 9:30 PM.", "link": "https://www.sleepfoundation.org/bedroom-environment/blue-light", "duration": "Daily", "icon": "📵"},
            {"title": "Sleep Sounds on YouTube", "desc": "Rain and nature sounds improve sleep quality significantly.", "link": "https://www.youtube.com/results?search_query=rain+sounds+sleep+8+hours", "duration": "8 hours", "icon": "🌧️"},
        ],
        'exercise': [
            {"title": "20-Min Daily Walk", "desc": "A brisk walk releases endorphins. Do it at the same time daily.", "link": "https://www.youtube.com/results?search_query=20+minute+walk+cardio", "duration": "20 min", "icon": "🚶"},
            {"title": "Yoga With Adriene (Free)", "desc": "YouTube yoga that is beginner-friendly and excellent for mood.", "link": "https://www.youtube.com/c/yogawithadriene", "duration": "20-30 min", "icon": "🧘"},
            {"title": "Morning Stretch Routine", "desc": "10 minutes of gentle stretching reduces cortisol and improves mood.", "link": "https://www.youtube.com/results?search_query=morning+stretch+routine+10+minutes", "duration": "10 min", "icon": "🤸"},
        ],
        'wellness': [
            {"title": "Gratitude Journal Daily", "desc": "Write 3 things you are grateful for every morning. Rewires the brain.", "link": "https://ggia.berkeley.edu/practice/gratitude_journal", "duration": "5 min", "icon": "📓"},
            {"title": "Spend Time in Nature", "desc": "Even 20 minutes in a park reduces cortisol by 21 percent.", "link": "https://www.mind.org.uk/information-support/tips-for-everyday-living/nature-and-mental-health/", "duration": "20+ min", "icon": "🌳"},
            {"title": "Limit Social Media to 30 Min", "desc": "Use Screen Time or Digital Wellbeing apps to set daily limits.", "link": "https://wellbeing.google", "duration": "Daily", "icon": "📱"},
            {"title": "iCall Free Counselling", "desc": "iCall offers free psychosocial support. Call or use their platform.", "link": "https://icallhelpline.org", "duration": "As needed", "icon": "📞"},
        ],
        'crisis': []
    },
    'moderate': {
        'meditation': [
            {"title": "10-Min Guided Meditation Daily", "desc": "Use Calm or Headspace for guided sessions. Consistency is key.", "link": "https://www.calm.com", "duration": "10-15 min", "icon": "🧘"},
            {"title": "Progressive Muscle Relaxation", "desc": "Tense and release each muscle group. Reduces physical anxiety.", "link": "https://www.youtube.com/results?search_query=progressive+muscle+relaxation+guided", "duration": "15 min", "icon": "💪"},
            {"title": "MBSR Programme Free Resources", "desc": "Mindfulness-Based Stress Reduction from UMass Medical School.", "link": "https://www.umassmed.edu/cfm/mindfulness-based-programs/mbsr-courses/", "duration": "8 weeks", "icon": "🌿"},
            {"title": "Box Breathing Method", "desc": "4 counts in, 4 hold, 4 out, 4 hold. Practice 3 times daily.", "link": "https://www.youtube.com/results?search_query=box+breathing+technique", "duration": "5 min", "icon": "📦"},
        ],
        'sleep': [
            {"title": "Sleep Foundation Full Guide", "desc": "Follow the complete sleep hygiene checklist for better rest.", "link": "https://www.sleepfoundation.org/sleep-hygiene", "duration": "Ongoing", "icon": "🌙"},
            {"title": "No Caffeine After 2 PM", "desc": "Caffeine has a 6-hour half-life and disrupts sleep quality.", "link": "https://www.sleepfoundation.org/nutrition/caffeine-and-sleep", "duration": "Daily", "icon": "☕"},
            {"title": "Cool Dark Room Setup", "desc": "Keep bedroom at 18-20 degrees C with blackout curtains.", "link": "https://www.sleepfoundation.org/bedroom-environment", "duration": "Setup once", "icon": "🌙"},
            {"title": "NSDR Yoga Nidra", "desc": "Non-Sleep Deep Rest. 20 min equals 1-2 hours of sleep restoration.", "link": "https://www.youtube.com/results?search_query=NSDR+yoga+nidra+20+minutes", "duration": "20 min", "icon": "😴"},
        ],
        'exercise': [
            {"title": "30-Min Walk 5 Times Per Week", "desc": "Exercise is as effective as medication for mild-moderate depression.", "link": "https://www.youtube.com/results?search_query=30+minute+walking+workout", "duration": "30 min", "icon": "🚶"},
            {"title": "Yoga for Anxiety and Depression", "desc": "Yoga With Adriene has specific playlists for mental health support.", "link": "https://www.youtube.com/c/yogawithadriene", "duration": "20-30 min", "icon": "🧘"},
            {"title": "Swimming or Cycling", "desc": "Rhythmic aerobic exercise is especially effective for anxiety relief.", "link": "https://www.youtube.com/results?search_query=cycling+for+mental+health", "duration": "30 min", "icon": "🏊"},
        ],
        'wellness': [
            {"title": "iCall Free Counselling TISS", "desc": "Highly recommended. Free support from trained professionals.", "link": "https://icallhelpline.org", "duration": "As needed", "icon": "📞"},
            {"title": "Vandrevala Foundation 24/7", "desc": "24/7 mental health helpline. Free and confidential support.", "link": "https://www.vandrevalafoundation.com", "duration": "24/7", "icon": "🆘"},
            {"title": "Free CBT Self-Help Workbook", "desc": "Cognitive Behaviour Therapy workbook from Centre for Clinical Interventions.", "link": "https://www.cci.health.wa.gov.au/Resources/Looking-After-Yourself", "duration": "Self-paced", "icon": "📖"},
            {"title": "Set Healthy Boundaries", "desc": "Learn to say no. Boundaries protect your mental energy.", "link": "https://psychcentral.com/lib/what-are-personal-boundaries", "duration": "Ongoing", "icon": "🛡️"},
        ],
        'crisis': [
            {"title": "Book a Counsellor This Week", "desc": "Consider booking an appointment with a psychologist soon.", "link": "https://icallhelpline.org", "duration": "This week", "icon": "🏥"},
            {"title": "Talk to Someone Today", "desc": "Share how you are feeling with a trusted friend or family member.", "link": None, "duration": "Today", "icon": "💬"},
        ]
    },
    'high': {
        'meditation': [
            {"title": "5-4-3-2-1 Grounding Now", "desc": "Name 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste.", "link": "https://www.youtube.com/results?search_query=5+4+3+2+1+grounding+technique", "duration": "3-5 min", "icon": "🌿"},
            {"title": "Crisis Breathing 4-7-8", "desc": "Inhale 4, hold 7, exhale 8. Do this right now if overwhelmed.", "link": "https://www.youtube.com/results?search_query=4+7+8+breathing+anxiety+relief", "duration": "3 min", "icon": "🌬️"},
            {"title": "Calm App Emergency Feature", "desc": "Open Calm app now. Use Emergency Calm or SOS breathing.", "link": "https://www.calm.com", "duration": "10 min", "icon": "📱"},
        ],
        'sleep': [
            {"title": "Consult a Doctor About Sleep", "desc": "Persistent sleep problems need medical attention. See a GP.", "link": "https://www.practo.com/find-doctors/psychiatrist", "duration": "This week", "icon": "🏥"},
            {"title": "Avoid Alcohol Completely", "desc": "Alcohol worsens depression and disrupts REM sleep.", "link": "https://www.sleepfoundation.org/nutrition/alcohol-and-sleep", "duration": "Immediately", "icon": "🚫"},
            {"title": "NSDR for Recovery", "desc": "Yoga Nidra supports nervous system recovery even without sleep.", "link": "https://www.youtube.com/results?search_query=yoga+nidra+for+depression+healing", "duration": "20 min", "icon": "😴"},
        ],
        'exercise': [
            {"title": "10-Min Gentle Walk Daily", "desc": "Even a short walk helps. Any movement counts right now.", "link": "https://www.youtube.com/results?search_query=gentle+10+minute+walk+mental+health", "duration": "10 min", "icon": "🚶"},
            {"title": "Restorative Yoga for Healing", "desc": "Very gentle recovery-focused yoga. Perfect when energy is very low.", "link": "https://www.youtube.com/results?search_query=restorative+yoga+for+depression+anxiety", "duration": "20 min", "icon": "🧘"},
        ],
        'wellness': [
            {"title": "Call iCall Right Now", "desc": "Free confidential trained counsellors. Call 9152987821 immediately.", "link": "tel:9152987821", "duration": "Now", "icon": "📞"},
            {"title": "Vandrevala Foundation 24/7", "desc": "Call 1860-2662-345 any time. Available 24 hours 7 days.", "link": "tel:18602662345", "duration": "24/7", "icon": "🆘"},
            {"title": "NIMHANS Helpline", "desc": "National mental health helpline. Call 080-46110007.", "link": "tel:08046110007", "duration": "Available daily", "icon": "🏥"},
            {"title": "Book a Psychiatrist Appointment", "desc": "Please see a psychiatrist this week. Your health is urgent.", "link": "https://www.practo.com/find-doctors/psychiatrist", "duration": "This week", "icon": "🏥"},
            {"title": "Tell Your Emergency Contact", "desc": "Let someone who cares about you know how you are feeling.", "link": None, "duration": "Today", "icon": "💙"},
        ],
        'crisis': [
            {"title": "iCall TISS - 9152987821", "desc": "Free psychosocial support. Monday to Saturday 8AM to 10PM.", "link": "tel:9152987821", "duration": "Call now", "icon": "📞"},
            {"title": "Vandrevala - 1860-2662-345", "desc": "24/7 crisis support. Free and confidential.", "link": "tel:18602662345", "duration": "24/7", "icon": "🆘"},
            {"title": "NIMHANS - 080-46110007", "desc": "National mental health institute helpline.", "link": "tel:08046110007", "duration": "Daily", "icon": "🏥"},
            {"title": "iCall Online Chat", "desc": "Cannot call? Use iCall online chat support instead.", "link": "https://icallhelpline.org", "duration": "Online", "icon": "💬"},
        ]
    }
}

@recommendation_bp.route('/get', methods=['GET'])
@jwt_required()
def get_recommendations():
    try:
        user_id = int(get_jwt_identity())
        latest = Assessment.query.filter_by(user_id=user_id).order_by(
            Assessment.created_at.desc()
        ).first()
        risk_level = latest.risk_level if latest else 'low'
        recs = RECOMMENDATIONS.get(risk_level, RECOMMENDATIONS['low'])
        return jsonify({'risk_level': risk_level, 'recommendations': recs}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@recommendation_bp.route('/by-risk/<risk_level>', methods=['GET'])
@jwt_required()
def get_by_risk(risk_level):
    if risk_level not in ['low', 'moderate', 'high']:
        return jsonify({'error': 'Invalid risk level'}), 400
    recs = RECOMMENDATIONS.get(risk_level, RECOMMENDATIONS['low'])
    return jsonify({'risk_level': risk_level, 'recommendations': recs}), 200
