from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.timetable import WellnessTimetable
from app.models.assessment import Assessment
from app.models.mood_journal import MoodEntry
from datetime import datetime, date, timedelta
import json

timetable_bp = Blueprint('timetable', __name__)

DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

# ─────────────────────────────────────────────
#  Templates keyed by risk level
# ─────────────────────────────────────────────

LOW_PLAN = [
    {
        "day": "Monday",
        "theme": "Fresh Start",
        "color": "teal",
        "activities": [
            {"time": "6:30 AM",  "activity": "Morning Stretch (10 min)",       "category": "exercise",    "duration": "10 min",  "icon": "🧘"},
            {"time": "7:00 AM",  "activity": "Healthy Breakfast + Hydration",  "category": "nutrition",   "duration": "20 min",  "icon": "🥗"},
            {"time": "8:00 AM",  "activity": "Gratitude Journaling (3 items)", "category": "mindfulness", "duration": "10 min",  "icon": "📓"},
            {"time": "6:00 PM",  "activity": "30-Min Evening Walk",            "category": "exercise",    "duration": "30 min",  "icon": "🚶"},
            {"time": "9:30 PM",  "activity": "Reading / No-Screen Wind Down",  "category": "sleep",       "duration": "30 min",  "icon": "📚"},
            {"time": "10:00 PM", "activity": "Sleep (7–8 hours)",              "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Tuesday",
        "theme": "Mind & Body",
        "color": "green",
        "activities": [
            {"time": "6:30 AM",  "activity": "5-Min Breathing Exercise",       "category": "mindfulness", "duration": "5 min",   "icon": "🌬️"},
            {"time": "7:00 AM",  "activity": "Nutritious Breakfast",           "category": "nutrition",   "duration": "20 min",  "icon": "🍳"},
            {"time": "12:30 PM", "activity": "Hydration Check (2+ glasses)",   "category": "nutrition",   "duration": "5 min",   "icon": "💧"},
            {"time": "5:30 PM",  "activity": "Light Yoga (20 min)",            "category": "exercise",    "duration": "20 min",  "icon": "🧘"},
            {"time": "7:00 PM",  "activity": "Connect with a Friend/Family",   "category": "social",      "duration": "30 min",  "icon": "📞"},
            {"time": "10:00 PM", "activity": "Sleep",                          "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Wednesday",
        "theme": "Social Wellness",
        "color": "blue",
        "activities": [
            {"time": "6:45 AM",  "activity": "Morning Meditation (10 min)",    "category": "mindfulness", "duration": "10 min",  "icon": "🧘"},
            {"time": "7:15 AM",  "activity": "Balanced Breakfast",             "category": "nutrition",   "duration": "20 min",  "icon": "🥣"},
            {"time": "1:00 PM",  "activity": "Lunchtime Walk (15 min)",        "category": "exercise",    "duration": "15 min",  "icon": "🚶"},
            {"time": "6:00 PM",  "activity": "Creative Hobby (art/music)",     "category": "hobby",       "duration": "45 min",  "icon": "🎨"},
            {"time": "9:00 PM",  "activity": "Journaling — Highlight of Day",  "category": "mindfulness", "duration": "10 min",  "icon": "📓"},
            {"time": "10:00 PM", "activity": "Sleep",                          "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Thursday",
        "theme": "Energy Boost",
        "color": "yellow",
        "activities": [
            {"time": "6:30 AM",  "activity": "Cardio / Jogging (20 min)",      "category": "exercise",    "duration": "20 min",  "icon": "🏃"},
            {"time": "7:00 AM",  "activity": "Protein-rich Breakfast",         "category": "nutrition",   "duration": "20 min",  "icon": "🥚"},
            {"time": "3:00 PM",  "activity": "Afternoon Hydration + Snack",    "category": "nutrition",   "duration": "10 min",  "icon": "🍎"},
            {"time": "6:00 PM",  "activity": "Evening Stretch / Yoga",         "category": "exercise",    "duration": "20 min",  "icon": "🧘"},
            {"time": "8:30 PM",  "activity": "Positive Affirmations (5 min)",  "category": "mindfulness", "duration": "5 min",   "icon": "✨"},
            {"time": "10:00 PM", "activity": "Sleep",                          "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Friday",
        "theme": "Mindful Friday",
        "color": "violet",
        "activities": [
            {"time": "7:00 AM",  "activity": "Slow Morning — No Rush",         "category": "mindfulness", "duration": "30 min",  "icon": "☀️"},
            {"time": "7:30 AM",  "activity": "Healthy Breakfast",              "category": "nutrition",   "duration": "20 min",  "icon": "🥗"},
            {"time": "12:00 PM", "activity": "Mindful Lunch (no screens)",     "category": "mindfulness", "duration": "30 min",  "icon": "🍱"},
            {"time": "6:00 PM",  "activity": "Evening Walk + Music",           "category": "exercise",    "duration": "30 min",  "icon": "🎵"},
            {"time": "8:00 PM",  "activity": "Plan a fun weekend activity",    "category": "social",      "duration": "20 min",  "icon": "📅"},
            {"time": "10:00 PM", "activity": "Sleep",                          "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Saturday",
        "theme": "Active Recovery",
        "color": "orange",
        "activities": [
            {"time": "7:30 AM",  "activity": "Leisurely Morning Walk",         "category": "exercise",    "duration": "30 min",  "icon": "🌳"},
            {"time": "8:00 AM",  "activity": "Brunch with Family/Friends",     "category": "social",      "duration": "1 hour",  "icon": "🥞"},
            {"time": "11:00 AM", "activity": "Hobby or Skill-Building",        "category": "hobby",       "duration": "1 hour",  "icon": "🎸"},
            {"time": "3:00 PM",  "activity": "Hydration + Light Snack",        "category": "nutrition",   "duration": "10 min",  "icon": "💧"},
            {"time": "6:00 PM",  "activity": "Nature / Park Visit",            "category": "exercise",    "duration": "45 min",  "icon": "🌿"},
            {"time": "10:30 PM", "activity": "Sleep",                          "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Sunday",
        "theme": "Rest & Recharge",
        "color": "pink",
        "activities": [
            {"time": "8:00 AM",  "activity": "Slow Morning Meditation",        "category": "mindfulness", "duration": "15 min",  "icon": "🧘"},
            {"time": "9:00 AM",  "activity": "Nutritious Breakfast",           "category": "nutrition",   "duration": "30 min",  "icon": "🍓"},
            {"time": "11:00 AM", "activity": "Digital Detox (2 hours)",        "category": "mindfulness", "duration": "2 hours", "icon": "📵"},
            {"time": "2:00 PM",  "activity": "Rest / Nap if needed",           "category": "sleep",       "duration": "1 hour",  "icon": "😴"},
            {"time": "5:00 PM",  "activity": "Weekly Journal Reflection",      "category": "mindfulness", "duration": "20 min",  "icon": "📓"},
            {"time": "10:00 PM", "activity": "Early Sleep for fresh week",     "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
]

MODERATE_PLAN = [
    {
        "day": "Monday",
        "theme": "Gentle Beginning",
        "color": "yellow",
        "activities": [
            {"time": "6:30 AM",  "activity": "Deep Breathing (4-7-8 method, 10 min)", "category": "mindfulness", "duration": "10 min",  "icon": "🌬️"},
            {"time": "7:00 AM",  "activity": "Light Breakfast + 2 glasses water",     "category": "nutrition",   "duration": "20 min",  "icon": "🥣"},
            {"time": "7:30 AM",  "activity": "Gentle 15-min Walk",                    "category": "exercise",    "duration": "15 min",  "icon": "🚶"},
            {"time": "12:30 PM", "activity": "Mindful Lunch (no phone)",              "category": "mindfulness", "duration": "30 min",  "icon": "🍱"},
            {"time": "3:00 PM",  "activity": "Hydration reminder (1 glass)",          "category": "nutrition",   "duration": "5 min",   "icon": "💧"},
            {"time": "6:00 PM",  "activity": "Guided Meditation (YouTube/App)",       "category": "mindfulness", "duration": "15 min",  "icon": "🧘"},
            {"time": "8:00 PM",  "activity": "Talk to someone you trust",             "category": "social",      "duration": "30 min",  "icon": "💬"},
            {"time": "9:30 PM",  "activity": "No screens — reading or journaling",    "category": "sleep",       "duration": "30 min",  "icon": "📚"},
            {"time": "10:00 PM", "activity": "Sleep (8 hours target)",                "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Tuesday",
        "theme": "Emotional Check-In",
        "color": "orange",
        "activities": [
            {"time": "7:00 AM",  "activity": "Body Scan Meditation (10 min)",         "category": "mindfulness", "duration": "10 min",  "icon": "🧘"},
            {"time": "7:30 AM",  "activity": "Protein Breakfast + Hydration",         "category": "nutrition",   "duration": "20 min",  "icon": "🥚"},
            {"time": "10:00 AM", "activity": "Mood Check — Rate 1-10 in app",         "category": "mindfulness", "duration": "5 min",   "icon": "😊"},
            {"time": "1:00 PM",  "activity": "Short Walk (10 min)",                   "category": "exercise",    "duration": "10 min",  "icon": "🚶"},
            {"time": "5:00 PM",  "activity": "Light Yoga / Stretching",               "category": "exercise",    "duration": "20 min",  "icon": "🧘"},
            {"time": "7:00 PM",  "activity": "Journaling — Emotions today",           "category": "mindfulness", "duration": "15 min",  "icon": "📓"},
            {"time": "9:00 PM",  "activity": "Warm shower + calming music",           "category": "sleep",       "duration": "20 min",  "icon": "🚿"},
            {"time": "10:00 PM", "activity": "Sleep",                                 "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Wednesday",
        "theme": "Movement Heals",
        "color": "green",
        "activities": [
            {"time": "6:45 AM",  "activity": "Morning Stretch (15 min)",              "category": "exercise",    "duration": "15 min",  "icon": "🤸"},
            {"time": "7:30 AM",  "activity": "Healthy Breakfast",                     "category": "nutrition",   "duration": "20 min",  "icon": "🥗"},
            {"time": "12:00 PM", "activity": "Hydration + Healthy Lunch",             "category": "nutrition",   "duration": "30 min",  "icon": "🍱"},
            {"time": "5:30 PM",  "activity": "30-min Cardio Walk or Cycle",           "category": "exercise",    "duration": "30 min",  "icon": "🚴"},
            {"time": "7:30 PM",  "activity": "Call a supportive friend",              "category": "social",      "duration": "20 min",  "icon": "📞"},
            {"time": "9:00 PM",  "activity": "Progressive Muscle Relaxation",         "category": "mindfulness", "duration": "10 min",  "icon": "🧘"},
            {"time": "10:00 PM", "activity": "Sleep",                                 "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Thursday",
        "theme": "Inner Strength",
        "color": "blue",
        "activities": [
            {"time": "7:00 AM",  "activity": "Affirmations — 5 positive statements",  "category": "mindfulness", "duration": "10 min",  "icon": "✨"},
            {"time": "7:30 AM",  "activity": "Nutritious Breakfast",                  "category": "nutrition",   "duration": "20 min",  "icon": "🥣"},
            {"time": "11:00 AM", "activity": "Hydration break (2 glasses)",           "category": "nutrition",   "duration": "5 min",   "icon": "💧"},
            {"time": "1:00 PM",  "activity": "Mindful Walk after lunch",              "category": "exercise",    "duration": "15 min",  "icon": "🚶"},
            {"time": "6:00 PM",  "activity": "Guided Breathing (Calm / Headspace)",   "category": "mindfulness", "duration": "15 min",  "icon": "📱"},
            {"time": "7:30 PM",  "activity": "Light creative activity",               "category": "hobby",       "duration": "30 min",  "icon": "🎨"},
            {"time": "9:30 PM",  "activity": "Limit social media — offline mode",     "category": "mindfulness", "duration": "30 min",  "icon": "📵"},
            {"time": "10:00 PM", "activity": "Sleep",                                 "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Friday",
        "theme": "Self-Compassion",
        "color": "pink",
        "activities": [
            {"time": "7:00 AM",  "activity": "Gentle Morning Meditation",             "category": "mindfulness", "duration": "15 min",  "icon": "🧘"},
            {"time": "7:30 AM",  "activity": "Healthy Breakfast",                     "category": "nutrition",   "duration": "20 min",  "icon": "🥗"},
            {"time": "2:00 PM",  "activity": "Hydration check + fruit snack",         "category": "nutrition",   "duration": "10 min",  "icon": "🍎"},
            {"time": "5:00 PM",  "activity": "Evening Walk in nature",                "category": "exercise",    "duration": "30 min",  "icon": "🌳"},
            {"time": "7:00 PM",  "activity": "Self-care ritual (bath, skincare)",     "category": "mindfulness", "duration": "30 min",  "icon": "🛁"},
            {"time": "9:00 PM",  "activity": "Write 3 wins from this week",           "category": "mindfulness", "duration": "10 min",  "icon": "📓"},
            {"time": "10:00 PM", "activity": "Sleep",                                 "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Saturday",
        "theme": "Social Recharge",
        "color": "teal",
        "activities": [
            {"time": "8:00 AM",  "activity": "Slow Wake-up + Herbal Tea",             "category": "nutrition",   "duration": "20 min",  "icon": "🍵"},
            {"time": "9:00 AM",  "activity": "30-min Morning Yoga",                   "category": "exercise",    "duration": "30 min",  "icon": "🧘"},
            {"time": "11:00 AM", "activity": "Spend time with supportive people",     "category": "social",      "duration": "2 hours", "icon": "👨‍👩‍👧"},
            {"time": "3:00 PM",  "activity": "Rest and Hydration",                    "category": "nutrition",   "duration": "30 min",  "icon": "💧"},
            {"time": "5:00 PM",  "activity": "Nature walk / park",                    "category": "exercise",    "duration": "30 min",  "icon": "🌿"},
            {"time": "9:00 PM",  "activity": "Prepare for next week — brief plan",    "category": "mindfulness", "duration": "15 min",  "icon": "📅"},
            {"time": "10:30 PM", "activity": "Sleep",                                 "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Sunday",
        "theme": "Deep Rest",
        "color": "violet",
        "activities": [
            {"time": "8:30 AM",  "activity": "Long Meditation (20 min)",              "category": "mindfulness", "duration": "20 min",  "icon": "🧘"},
            {"time": "9:00 AM",  "activity": "Wholesome Brunch",                      "category": "nutrition",   "duration": "45 min",  "icon": "🍳"},
            {"time": "11:00 AM", "activity": "Digital Detox (3 hours)",               "category": "mindfulness", "duration": "3 hours", "icon": "📵"},
            {"time": "3:00 PM",  "activity": "Restorative Nap (45 min max)",          "category": "sleep",       "duration": "45 min",  "icon": "😴"},
            {"time": "5:00 PM",  "activity": "Gentle Walk — no destination",          "category": "exercise",    "duration": "20 min",  "icon": "🌅"},
            {"time": "7:00 PM",  "activity": "Weekly reflection journaling",          "category": "mindfulness", "duration": "20 min",  "icon": "📓"},
            {"time": "9:30 PM",  "activity": "Prep for Monday (low-stress setup)",    "category": "mindfulness", "duration": "15 min",  "icon": "📅"},
            {"time": "10:00 PM", "activity": "Sleep",                                 "category": "sleep",       "duration": "8 hours", "icon": "🌙"},
        ]
    },
]

HIGH_PLAN = [
    {
        "day": "Monday",
        "theme": "Crisis Stabilisation",
        "color": "red",
        "activities": [
            {"time": "7:00 AM",  "activity": "4-7-8 Breathing on waking (10 min)",    "category": "mindfulness", "duration": "10 min",  "icon": "🌬️"},
            {"time": "7:30 AM",  "activity": "Light Breakfast — do not skip",          "category": "nutrition",   "duration": "20 min",  "icon": "🥣"},
            {"time": "8:00 AM",  "activity": "Text/call your emergency contact",       "category": "social",      "duration": "10 min",  "icon": "📞"},
            {"time": "10:00 AM", "activity": "Contact a mental health professional",   "category": "medical",     "duration": "1 hour",  "icon": "🏥"},
            {"time": "12:00 PM", "activity": "Hydration + light lunch",                "category": "nutrition",   "duration": "30 min",  "icon": "💧"},
            {"time": "2:00 PM",  "activity": "Grounding: 5-4-3-2-1 senses method",    "category": "mindfulness", "duration": "10 min",  "icon": "🌿"},
            {"time": "4:00 PM",  "activity": "Short gentle walk (10 min only)",        "category": "exercise",    "duration": "10 min",  "icon": "🚶"},
            {"time": "6:00 PM",  "activity": "Guided relaxation audio (YouTube)",      "category": "mindfulness", "duration": "20 min",  "icon": "🎧"},
            {"time": "8:00 PM",  "activity": "Call iCall if feeling overwhelmed",      "category": "medical",     "duration": "As long", "icon": "📱"},
            {"time": "9:30 PM",  "activity": "Dim lights, no screens",                 "category": "sleep",       "duration": "30 min",  "icon": "🌙"},
            {"time": "10:00 PM", "activity": "Sleep (8–9 hours essential)",            "category": "sleep",       "duration": "9 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Tuesday",
        "theme": "Reach Out",
        "color": "red",
        "activities": [
            {"time": "7:00 AM",  "activity": "Slow deep breaths before getting up",   "category": "mindfulness", "duration": "5 min",   "icon": "🌬️"},
            {"time": "7:30 AM",  "activity": "Mandatory Breakfast (eat something)",    "category": "nutrition",   "duration": "20 min",  "icon": "🥚"},
            {"time": "9:00 AM",  "activity": "Follow up with doctor/therapist appt",  "category": "medical",     "duration": "1 hour",  "icon": "🏥"},
            {"time": "11:00 AM", "activity": "Hydration — set hourly reminders",       "category": "nutrition",   "duration": "5 min",   "icon": "💧"},
            {"time": "1:00 PM",  "activity": "Lunch with someone (not alone)",         "category": "social",      "duration": "45 min",  "icon": "👥"},
            {"time": "3:00 PM",  "activity": "Rest — lie down, no pressure",           "category": "sleep",       "duration": "30 min",  "icon": "😴"},
            {"time": "5:00 PM",  "activity": "Very short walk — fresh air",            "category": "exercise",    "duration": "10 min",  "icon": "🌤️"},
            {"time": "7:00 PM",  "activity": "Journal: What do I need right now?",    "category": "mindfulness", "duration": "15 min",  "icon": "📓"},
            {"time": "10:00 PM", "activity": "Sleep",                                  "category": "sleep",       "duration": "9 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Wednesday",
        "theme": "Small Wins",
        "color": "orange",
        "activities": [
            {"time": "7:00 AM",  "activity": "Box Breathing (4 counts each side)",    "category": "mindfulness", "duration": "10 min",  "icon": "🌬️"},
            {"time": "7:30 AM",  "activity": "Breakfast + vitamins if prescribed",     "category": "nutrition",   "duration": "20 min",  "icon": "💊"},
            {"time": "10:00 AM", "activity": "Do ONE small task — celebrate it",       "category": "mindfulness", "duration": "30 min",  "icon": "✅"},
            {"time": "12:30 PM", "activity": "Hydration + light lunch",                "category": "nutrition",   "duration": "30 min",  "icon": "🍱"},
            {"time": "3:00 PM",  "activity": "Body scan meditation (10 min)",          "category": "mindfulness", "duration": "10 min",  "icon": "🧘"},
            {"time": "5:00 PM",  "activity": "Gentle walk outside",                    "category": "exercise",    "duration": "15 min",  "icon": "🚶"},
            {"time": "7:00 PM",  "activity": "Talk to your support person",            "category": "social",      "duration": "30 min",  "icon": "💬"},
            {"time": "9:00 PM",  "activity": "Write 1 thing that went okay today",     "category": "mindfulness", "duration": "10 min",  "icon": "📓"},
            {"time": "10:00 PM", "activity": "Sleep",                                  "category": "sleep",       "duration": "9 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Thursday",
        "theme": "Gentle Movement",
        "color": "orange",
        "activities": [
            {"time": "7:00 AM",  "activity": "Morning grounding (feel feet on floor)", "category": "mindfulness", "duration": "5 min",   "icon": "🌿"},
            {"time": "7:30 AM",  "activity": "Breakfast — warm food preferred",        "category": "nutrition",   "duration": "20 min",  "icon": "🍲"},
            {"time": "10:00 AM", "activity": "Therapy session / helpline call",        "category": "medical",     "duration": "1 hour",  "icon": "🏥"},
            {"time": "12:30 PM", "activity": "Balanced Lunch + water",                 "category": "nutrition",   "duration": "30 min",  "icon": "🥗"},
            {"time": "3:30 PM",  "activity": "15-min restorative yoga",                "category": "exercise",    "duration": "15 min",  "icon": "🧘"},
            {"time": "6:00 PM",  "activity": "Nature time — sit in park/garden",       "category": "exercise",    "duration": "20 min",  "icon": "🌳"},
            {"time": "8:00 PM",  "activity": "Watch something calming / comforting",   "category": "mindfulness", "duration": "30 min",  "icon": "📺"},
            {"time": "10:00 PM", "activity": "Sleep",                                  "category": "sleep",       "duration": "9 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Friday",
        "theme": "Hope & Healing",
        "color": "yellow",
        "activities": [
            {"time": "7:00 AM",  "activity": "Positive affirmation (say 1 aloud)",     "category": "mindfulness", "duration": "5 min",   "icon": "✨"},
            {"time": "7:30 AM",  "activity": "Nourishing Breakfast",                   "category": "nutrition",   "duration": "20 min",  "icon": "🥣"},
            {"time": "10:00 AM", "activity": "Hydration + sunlight exposure (10 min)", "category": "exercise",    "duration": "10 min",  "icon": "☀️"},
            {"time": "1:00 PM",  "activity": "Eat lunch — sit down, eat mindfully",    "category": "nutrition",   "duration": "30 min",  "icon": "🍱"},
            {"time": "4:00 PM",  "activity": "Short gentle walk",                      "category": "exercise",    "duration": "15 min",  "icon": "🚶"},
            {"time": "6:00 PM",  "activity": "Low-effort hobby (music/sketching)",     "category": "hobby",       "duration": "20 min",  "icon": "🎵"},
            {"time": "8:00 PM",  "activity": "Call iCall or Vandrevala if needed",     "category": "medical",     "duration": "As long", "icon": "📞"},
            {"time": "10:00 PM", "activity": "Sleep",                                  "category": "sleep",       "duration": "9 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Saturday",
        "theme": "Supported Rest",
        "color": "teal",
        "activities": [
            {"time": "8:00 AM",  "activity": "Wake gently — no alarms if possible",   "category": "sleep",       "duration": "—",       "icon": "🌅"},
            {"time": "9:00 AM",  "activity": "Warm breakfast + herbal tea",            "category": "nutrition",   "duration": "30 min",  "icon": "🍵"},
            {"time": "10:30 AM", "activity": "Spend time with a safe person",          "category": "social",      "duration": "2 hours", "icon": "👥"},
            {"time": "1:00 PM",  "activity": "Light lunch + rest",                     "category": "nutrition",   "duration": "1 hour",  "icon": "😴"},
            {"time": "4:00 PM",  "activity": "Slow walk — only if energy allows",      "category": "exercise",    "duration": "15 min",  "icon": "🚶"},
            {"time": "7:00 PM",  "activity": "Journaling — feelings without judgment", "category": "mindfulness", "duration": "20 min",  "icon": "📓"},
            {"time": "10:00 PM", "activity": "Sleep (prioritise rest)",                "category": "sleep",       "duration": "9 hours", "icon": "🌙"},
        ]
    },
    {
        "day": "Sunday",
        "theme": "Recovery & Renewal",
        "color": "violet",
        "activities": [
            {"time": "8:00 AM",  "activity": "Slow morning — no obligations",          "category": "mindfulness", "duration": "30 min",  "icon": "☀️"},
            {"time": "9:00 AM",  "activity": "Nourishing Brunch",                      "category": "nutrition",   "duration": "45 min",  "icon": "🍳"},
            {"time": "11:00 AM", "activity": "Guided meditation for healing",          "category": "mindfulness", "duration": "20 min",  "icon": "🧘"},
            {"time": "1:00 PM",  "activity": "Rest — no pressure to be productive",    "category": "sleep",       "duration": "1 hour",  "icon": "😴"},
            {"time": "4:00 PM",  "activity": "Safe outdoor time (even 10 min)",        "category": "exercise",    "duration": "10 min",  "icon": "🌿"},
            {"time": "6:00 PM",  "activity": "Review: Did I take care of myself?",     "category": "mindfulness", "duration": "10 min",  "icon": "✅"},
            {"time": "8:00 PM",  "activity": "Contact support if feeling low",         "category": "medical",     "duration": "As long", "icon": "📞"},
            {"time": "9:30 PM",  "activity": "Prepare minimal plan for Monday",        "category": "mindfulness", "duration": "10 min",  "icon": "📅"},
            {"time": "10:00 PM", "activity": "Sleep",                                  "category": "sleep",       "duration": "9 hours", "icon": "🌙"},
        ]
    },
]

PLAN_MAP = {'low': LOW_PLAN, 'moderate': MODERATE_PLAN, 'high': HIGH_PLAN}


@timetable_bp.route('/generate', methods=['POST'])
@jwt_required()
def generate_timetable():
    try:
        user_id = int(get_jwt_identity())
        latest = Assessment.query.filter_by(user_id=user_id).order_by(
            Assessment.created_at.desc()
        ).first()
        risk_level = latest.risk_level if latest else 'low'

        today = date.today()
        week_start = today - timedelta(days=today.weekday())

        # Check for existing active timetable this week
        existing = WellnessTimetable.query.filter_by(
            user_id=user_id, week_start=week_start, is_active=True
        ).first()
        if existing:
            return jsonify({'timetable': existing.to_dict(), 'already_existed': True}), 200

        plan = PLAN_MAP.get(risk_level, LOW_PLAN)
        tt = WellnessTimetable(
            user_id=user_id,
            week_start=week_start,
            risk_level=risk_level,
            plan=json.dumps(plan)
        )
        db.session.add(tt)
        db.session.commit()
        return jsonify({'timetable': tt.to_dict(), 'already_existed': False}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@timetable_bp.route('/current', methods=['GET'])
@jwt_required()
def get_current_timetable():
    try:
        user_id = int(get_jwt_identity())
        today = date.today()
        week_start = today - timedelta(days=today.weekday())

        tt = WellnessTimetable.query.filter_by(
            user_id=user_id, week_start=week_start, is_active=True
        ).first()

        if not tt:
            latest = Assessment.query.filter_by(user_id=user_id).order_by(
                Assessment.created_at.desc()
            ).first()
            risk_level = latest.risk_level if latest else 'low'
            plan = PLAN_MAP.get(risk_level, LOW_PLAN)
            tt = WellnessTimetable(
                user_id=user_id,
                week_start=week_start,
                risk_level=risk_level,
                plan=json.dumps(plan)
            )
            db.session.add(tt)
            db.session.commit()

        return jsonify({'timetable': tt.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@timetable_bp.route('/history', methods=['GET'])
@jwt_required()
def get_timetable_history():
    try:
        user_id = int(get_jwt_identity())
        history = WellnessTimetable.query.filter_by(user_id=user_id).order_by(
            WellnessTimetable.week_start.desc()
        ).limit(8).all()
        return jsonify({'history': [t.to_dict() for t in history]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
