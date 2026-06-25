from app import db
from app.models.doctor import Doctor

{
"name": "Dr. Harish Shetty",
"specialty": "Psychiatrist",
"qualification": "MBBS, MD (Psychiatry), DPM",
"hospital": "Dr. L H Hiranandani Hospital",
"address": "Hiranandani Gardens, Powai, Mumbai 400076",
"city": "Mumbai",
"phone": "+91-22-25763300",
"email": "[psychiatry@hiranandanihospital.org](mailto:psychiatry@hiranandanihospital.org)",
"website": "https://www.hiranandanihospital.org",
"maps_link": "https://maps.google.com/?q=Hiranandani+Hospital+Powai+Mumbai",
"rating": 4.8,
"available_days": "Mon–Sat",
"timing": "10:00 AM – 5:00 PM",
"consultation_fee": "₹1000 – ₹1600",
"risk_levels": "high",
"focus_area": "depression,anxiety,crisis"
},

{
"name": "Dr. Nandita Godbole",
"specialty": "Psychiatrist",
"qualification": "MBBS, MD (Psychiatry)",
"hospital": "Kokilaben Dhirubhai Ambani Hospital",
"address": "Andheri West, Mumbai 400053",
"city": "Mumbai",
"phone": "+91-22-30999999",
"email": "[psychiatry@kokilabenhospital.com](mailto:psychiatry@kokilabenhospital.com)",
"website": "https://www.kokilabenhospital.com",
"maps_link": "https://maps.google.com/?q=Kokilaben+Hospital+Andheri+West+Mumbai",
"rating": 4.7,
"available_days": "Mon–Sat",
"timing": "9:00 AM – 4:00 PM",
"consultation_fee": "₹1100 – ₹1800",
"risk_levels": "high",
"focus_area": "depression,anxiety,stress"
},

{
"name": "Dr. Avinash De Sousa",
"specialty": "Consultant Psychiatrist",
"qualification": "MBBS, MD (Psychiatry)",
"hospital": "Sion Hospital",
"address": "Sion East, Mumbai 400022",
"city": "Mumbai",
"phone": "+91-22-24076381",
"email": "[psychiatry@sionhospital.org](mailto:psychiatry@sionhospital.org)",
"website": "https://www.sionhospital.org",
"maps_link": "https://maps.google.com/?q=Sion+Hospital+Mumbai",
"rating": 4.6,
"available_days": "Mon–Fri",
"timing": "9:00 AM – 2:00 PM",
"consultation_fee": "₹200 – ₹500",
"risk_levels": "moderate",
"focus_area": "depression,anxiety"
},

{
"name": "Vandrevala Foundation Helpline",
"specialty": "24/7 Mental Health Support",
"qualification": "Licensed Counsellors",
"hospital": "Vandrevala Foundation",
"address": "Online Support - India",
"city": "Online",
"phone": "18602662345",
"email": "[info@vandrevalafoundation.com](mailto:info@vandrevalafoundation.com)",
"website": "https://www.vandrevalafoundation.com",
"maps_link": "https://www.vandrevalafoundation.com",
"rating": 4.8,
"available_days": "Every Day",
"timing": "24 Hours",
"consultation_fee": "Free",
"risk_levels": "all",
"focus_area": "crisis,depression,anxiety"
},

{
"name": "Practo Online Psychiatry",
"specialty": "Online Psychiatry Consultation",
"qualification": "Verified Psychiatrists",
"hospital": "Practo",
"address": "Online - India",
"city": "Online",
"phone": "+91-80-49540500",
"email": "[support@practo.com](mailto:support@practo.com)",
"website": "https://www.practo.com/consult/psychiatrist-online",
"maps_link": "https://www.practo.com/consult/psychiatrist-online",
"rating": 4.5,
"available_days": "Every Day",
"timing": "24 Hours",
"consultation_fee": "₹300 – ₹900",
"risk_levels": "all",
"focus_area": "anxiety,depression,stress"
}



def seed_doctors():
    """Insert doctors only if table is empty."""
    try:
        if Doctor.query.count() == 0:
            for d in DOCTORS_DATA:
                doc = Doctor(**d)
                db.session.add(doc)
            db.session.commit()
            print(f"✅  Seeded {len(DOCTORS_DATA)} doctors successfully.")
        else:
            print(f"ℹ️   Doctors table already has data — skipping seed.")
    except Exception as e:
        db.session.rollback()
        print(f"❌  Doctor seed error: {e}")