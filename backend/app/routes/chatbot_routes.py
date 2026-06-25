from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.assessment import Assessment
from app.models.mood_journal import MoodEntry
import random
import re

chatbot_bp = Blueprint('chatbot', __name__)

# ─── Response banks keyed by intent ────────────────────────────────────────

RESPONSES = {
    'greeting': [
        "Hello! I'm MindBot 💙 I'm here to support you. How are you feeling today?",
        "Hi there! 😊 I'm glad you're here. What's on your mind?",
        "Hey! Welcome 💫 I'm your mental wellness companion. How can I support you right now?",
    ],
    'low_feeling': {
        'low': [
            "It's completely normal to have off moments even when things are generally okay 🌤️ What's been on your mind?",
            "I hear you 💙 Even small dips matter. Try a 5-minute walk or some deep breaths — it really helps!",
            "Thank you for sharing that 🙏 Remember, you don't have to feel amazing every day. What's one small thing that usually lifts you up?",
        ],
        'moderate': [
            "I'm really glad you told me 💙 You're not alone in this. Have you been able to talk to someone you trust lately?",
            "Feeling low when you're already going through a tough time is really hard 😔 Be gentle with yourself today. One step at a time.",
            "That takes courage to acknowledge 💪 You're doing better than you think just by being aware. Consider reaching out to a counsellor — it helps a lot.",
        ],
        'high': [
            "I hear you, and I'm here 💙 Please know you are not alone. Can you reach out to your emergency contact or call iCall: 9152987821 right now?",
            "Thank you for trusting me with this 🙏 This sounds really heavy. Please talk to someone — iCall (9152987821) or Vandrevala (1860-2662-345) are available now.",
            "You matter so much 💙 I know it doesn't feel that way right now, but please reach out to a professional. You deserve support.",
        ]
    },
    'anxious': {
        'low': [
            "Anxiety can creep up even on good days 🌿 Try the 4-7-8 breath: inhale 4 counts, hold 7, exhale 8. Want to try?",
            "Take a breath with me 🌬️ You're safe right now. What's worrying you most — can we break it into smaller pieces?",
        ],
        'moderate': [
            "Anxiety at moderate levels needs real attention 💙 Ground yourself: name 5 things you can see, 4 you can touch, 3 you can hear.",
            "That anxious feeling is tough 😔 Have you tried box breathing? Inhale 4, hold 4, exhale 4, hold 4. Repeat 4 times. It genuinely helps!",
        ],
        'high': [
            "I can feel the weight of what you're going through 💙 Please use the 5-4-3-2-1 grounding method right now and call iCall: 9152987821 if it feels overwhelming.",
            "High anxiety needs professional support 🏥 Please reach out to a therapist or call Vandrevala Foundation: 1860-2662-345. You're stronger than this moment.",
        ]
    },
    'sad': {
        'low': [
            "Sadness is a valid emotion 💙 Allow yourself to feel it without judgment. What's making you feel this way?",
            "I'm here with you 🤗 Sometimes writing down how you feel helps release it. Have you tried journaling?",
        ],
        'moderate': [
            "I'm sorry you're feeling this way 💔 Sadness at this level deserves real care. Have you spoken to a counsellor? It really does help.",
            "You deserve to feel better than this 💙 Consider talking to someone — even a trusted friend. You don't have to carry this alone.",
        ],
        'high': [
            "Deep sadness is so hard to carry 💙 Please reach out to iCall (9152987821) or NIMHANS (080-46110007) today. You deserve support.",
            "I care about you and I don't want you to go through this alone 🙏 Please contact your emergency contact or a crisis helpline right now.",
        ]
    },
    'stress': {
        'low': [
            "Stress is manageable when you break it down 🧠 What's the #1 thing stressing you? Let's talk through it.",
            "Try the STOP technique: Stop, Take a breath, Observe, Proceed. It helps interrupt the stress cycle 🌿",
        ],
        'moderate': [
            "Moderate stress is a real signal your body needs a break 💙 When did you last take proper time for yourself?",
            "Stress at this level can affect your sleep and health 😔 Please try to delegate one thing today and schedule a 20-min rest.",
        ],
        'high': [
            "This level of stress is serious and you need support 💙 Please speak to a professional. iCall: 9152987821 can help.",
            "Chronic high stress harms both mind and body 🏥 Please reach out to a mental health professional or your doctor this week.",
        ]
    },
    'sleep': [
        "Sleep is medicine 💤 Try keeping a fixed sleep time, avoid screens 30 min before bed, and keep your room cool and dark.",
        "Poor sleep makes everything harder 😔 Try the 4-7-8 breathing technique as you lie down — it slows your nervous system beautifully.",
        "Your body heals while you sleep 🌙 If sleep has been consistently bad, please mention it to a doctor — it's worth addressing.",
    ],
    'motivation': {
        'low': [
            "You're doing great! 🌟 Even being here and checking in shows real self-awareness. Keep it up!",
            "Every day you show up for yourself is a win 💪 You're building resilience one day at a time.",
            "You have so much strength in you 🌟 Keep nurturing your mind the way you're doing!",
        ],
        'moderate': [
            "You're fighting hard and that matters 💪 Even on tough days, reaching out for support is an act of bravery.",
            "Progress isn't always linear 🌱 Be proud of yourself for recognising where you are and seeking help.",
            "You are more resilient than you know 💙 This difficult period will pass. Keep going, one hour at a time.",
        ],
        'high': [
            "You are incredibly brave for being here 💙 Reaching out, even to a chatbot, takes courage. Please also reach out to a person today.",
            "You matter deeply — to yourself and to others 🙏 This pain is real but temporary. With the right support, things can and do get better.",
            "Asking for help is the bravest thing you can do 💪 Please call iCall (9152987821) — they are kind, trained, and ready to listen.",
        ]
    },
    'help': [
        "I can help you with: 💙\n• Motivation and encouragement\n• Breathing and grounding techniques\n• Sleep tips\n• Stress management ideas\n• Connecting you to crisis resources\n\nJust tell me how you're feeling!",
    ],
    'crisis': [
        "Please reach out immediately 🆘\n\n📞 iCall: 9152987821\n📞 Vandrevala: 1860-2662-345\n📞 NIMHANS: 080-46110007\n\nYou are not alone. Help is available right now 💙",
    ],
    'breathing': [
        "Let's do 4-7-8 breathing together 🌬️\n\n• Inhale slowly for 4 counts\n• Hold for 7 counts\n• Exhale fully for 8 counts\n\nRepeat 4 times. It activates your parasympathetic nervous system and calms anxiety naturally 🌿",
        "Try box breathing 📦\n\n• Inhale for 4 counts\n• Hold for 4 counts\n• Exhale for 4 counts\n• Hold for 4 counts\n\nRepeat 4–6 times. Used by athletes, soldiers, and therapists to stay calm 💙",
    ],
    'affirmation': [
        "Here's your affirmation for today ✨\n\n\"I am allowed to take up space. I am allowed to feel. I am doing the best I can and that is enough.\"",
        "Say this to yourself 💙\n\n\"I have overcome hard days before. I have the strength to get through this one too. I am worthy of care and kindness.\"",
        "Repeat after me 🌟\n\n\"My feelings are valid. I am not a burden. Today I choose to be gentle with myself.\"",
        "Today's affirmation 🌸\n\n\"I am growing even when it doesn't feel like it. Every small step counts. I am enough.\"",
    ],
    'default': [
        "I'm here with you 💙 Can you tell me more about how you're feeling?",
        "Thank you for sharing 🙏 I want to understand better — what's been the hardest part today?",
        "I hear you 💙 Would you like some breathing exercises, a motivational message, or just to talk?",
    ]
}

def detect_intent(message):
    msg = message.lower().strip()
    if re.search(r'\b(hi|hello|hey|hiya|howdy|greetings)\b', msg):
        return 'greeting'
    if re.search(r'\b(suicid|kill myself|end my life|don.t want to live|no reason to live|want to die)\b', msg):
        return 'crisis'
    if re.search(r'\b(breath|breathing|inhale|exhale|calm down|panic)\b', msg):
        return 'breathing'
    if re.search(r'\b(affirm|motivation|inspire|positive|quote|encouragement|strength)\b', msg):
        return 'affirmation'
    if re.search(r'\b(help|what can you do|commands|options)\b', msg):
        return 'help'
    if re.search(r'\b(sleep|insomnia|can.t sleep|tired|exhausted|rest)\b', msg):
        return 'sleep'
    if re.search(r'\b(anxious|anxiety|panic|nervous|scared|worry|worried)\b', msg):
        return 'anxious'
    if re.search(r'\b(sad|depress|hopeless|empty|numb|cry|crying|tearful|grief)\b', msg):
        return 'sad'
    if re.search(r'\b(stress|stressed|overwhelm|pressure|burden|burnout)\b', msg):
        return 'stress'
    if re.search(r'\b(low|down|bad|awful|terrible|not good|not okay|not well|struggling)\b', msg):
        return 'low_feeling'
    if re.search(r'\b(motivat|cheer|encourage|feel better|uplift|positive)\b', msg):
        return 'motivation'
    return 'default'

def get_response(intent, risk_level):
    bank = RESPONSES.get(intent, RESPONSES['default'])
    if isinstance(bank, dict):
        options = bank.get(risk_level, bank.get('low', RESPONSES['default']))
    elif isinstance(bank, list):
        options = bank
    else:
        options = RESPONSES['default']
    return random.choice(options)

@chatbot_bp.route('/message', methods=['POST'])
@jwt_required()
def send_message():
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        user_message = data.get('message', '').strip()

        if not user_message:
            return jsonify({'error': 'Message cannot be empty'}), 400

        latest = Assessment.query.filter_by(user_id=user_id).order_by(
            Assessment.created_at.desc()
        ).first()
        risk_level = latest.risk_level if latest else 'low'

        intent = detect_intent(user_message)
        response = get_response(intent, risk_level)

        # Append crisis resources for high risk on any message
        crisis_append = ''
        if risk_level == 'high' and intent not in ['crisis', 'breathing', 'help', 'greeting']:
            crisis_append = '\n\n🆘 Remember: iCall is available at **9152987821**'

        return jsonify({
            'response': response + crisis_append,
            'intent': intent,
            'risk_level': risk_level
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@chatbot_bp.route('/quick-prompts', methods=['GET'])
@jwt_required()
def quick_prompts():
    try:
        user_id = int(get_jwt_identity())
        latest = Assessment.query.filter_by(user_id=user_id).order_by(
            Assessment.created_at.desc()
        ).first()
        risk_level = latest.risk_level if latest else 'low'

        prompts = {
            'low': [
                "I need some motivation 💪",
                "Give me a breathing exercise 🌬️",
                "Share an affirmation ✨",
                "I'm feeling a little down",
                "Sleep tips please 💤",
            ],
            'moderate': [
                "I'm feeling overwhelmed 😔",
                "Give me a grounding technique 🌿",
                "I need encouragement 💙",
                "I'm feeling anxious 😰",
                "Help me with stress 🧠",
            ],
            'high': [
                "I need help right now 🆘",
                "Give me a breathing exercise 🌬️",
                "I'm feeling very low 💔",
                "Who can I call? 📞",
                "I need encouragement 💙",
            ]
        }
        return jsonify({'prompts': prompts.get(risk_level, prompts['low']), 'risk_level': risk_level}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
