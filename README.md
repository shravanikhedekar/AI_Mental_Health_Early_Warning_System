# 🧠 AI Mental Health Early Warning System

> MCA Major Project — Full-Stack AI-Powered Mental Health Monitoring Platform

---

## 📋 Project Overview

The **AI Mental Health Early Warning System** is a full-stack web application that uses machine learning to detect early signs of mental health risk (anxiety, depression, stress) and provides personalized self-care recommendations.

---

## 🛠️ Tech Stack

| Layer       | Technology                                     |
|-------------|------------------------------------------------|
| Frontend    | React.js, Vite, Tailwind CSS, Framer Motion    |
| Backend     | Python Flask, Flask-JWT-Extended, SQLAlchemy   |
| Database    | MySQL 8.0                                      |
| AI/ML       | Scikit-learn (Gradient Boosting Classifier)    |
| Charts      | Recharts                                       |
| DevOps      | Docker, Docker Compose                         |

---

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone / extract project
cd AI-Mental-Health-Early-Warning-System

# Build and start all services
docker-compose up --build

# Access the app
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
```

---

### Option 2: Manual Setup

#### Prerequisites
- Python 3.11+
- Node.js 20+
- MySQL 8.0

---

#### 1. Database Setup

```sql
-- In MySQL shell
CREATE DATABASE mental_health_db;
```

---

#### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Linux/Mac
venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
# Edit .env file with your DB credentials:
# DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/mental_health_db

# Run backend (auto-creates tables + trains ML model)
python run.py
# Server starts at http://localhost:5000
```

---

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
# App starts at http://localhost:5173
```

---

## 📁 Project Structure

```
AI-Mental-Health-Early-Warning-System/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py              # Flask app factory
│   │   ├── routes/
│   │   │   ├── auth_routes.py       # Register, Login, Profile
│   │   │   ├── assessment_routes.py # Mental health questionnaire
│   │   │   ├── mood_routes.py       # Daily mood tracking
│   │   │   ├── journal_routes.py    # Private journaling
│   │   │   ├── dashboard_routes.py  # Statistics & charts data
│   │   │   ├── admin_routes.py      # Admin panel APIs
│   │   │   └── recommendation_routes.py
│   │   ├── models/
│   │   │   ├── user.py              # User model
│   │   │   ├── assessment.py        # Assessment model
│   │   │   └── mood_journal.py      # Mood & Journal models
│   │   └── ml/
│   │       └── train_model.py       # ML training & prediction
│   ├── requirements.txt
│   ├── run.py
│   ├── .env
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx           # Sidebar + header layout
│   │   │   └── SharedComponents.jsx # RiskBadge, StatCard, etc.
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # JWT auth state
│   │   ├── pages/
│   │   │   ├── Landing.jsx          # Public landing page
│   │   │   ├── Login.jsx            # Login form
│   │   │   ├── Register.jsx         # Multi-step registration
│   │   │   ├── Dashboard.jsx        # Main dashboard + charts
│   │   │   ├── Assessment.jsx       # Mental health questionnaire
│   │   │   ├── AssessmentResult.jsx # AI prediction results
│   │   │   ├── MoodTracker.jsx      # Daily mood logging
│   │   │   ├── Journal.jsx          # Private journaling
│   │   │   ├── Recommendations.jsx  # Self-care tips
│   │   │   ├── Profile.jsx          # User profile & settings
│   │   │   ├── AdminPanel.jsx       # Admin dashboard
│   │   │   └── NotFound.jsx         # 404 page
│   │   ├── services/
│   │   │   └── api.js               # Axios config + interceptors
│   │   ├── App.jsx                  # Routes + protected routes
│   │   ├── main.jsx
│   │   └── index.css                # Tailwind + global styles
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── nginx.conf
│   └── Dockerfile
│
├── docker-compose.yml
└── README.md
```

---

## ✨ Features

| Feature                     | Description                                               |
|-----------------------------|-----------------------------------------------------------|
| 🔐 JWT Authentication       | Secure register/login with bcrypt password hashing        |
| 🧠 AI Mental Health Assessment | GAD-7, PHQ-9, PSS-10 validated questionnaires          |
| 🤖 ML Risk Prediction        | Gradient Boosting Classifier with 94%+ accuracy          |
| 📊 Dashboard                 | Real-time charts, mood trends, risk distribution         |
| 😊 Mood Tracker              | Daily mood logging with emoji scale and trend analysis   |
| 📓 Private Journal           | Secure journaling with mood tags and full CRUD           |
| 💊 Self-Care Recommendations | Personalized by risk level: meditation, sleep, exercise  |
| 🚨 Emergency Alert System    | High-risk detection with crisis helpline integration     |
| 👨‍💼 Admin Panel              | User management, risk reports, assessment history        |
| 📱 Responsive Dark UI        | Modern dark theme with Framer Motion animations          |

---

## 🔑 Default Admin Setup

To make a user admin, run this SQL after registering:

```sql
USE mental_health_db;
UPDATE users SET is_admin = 1 WHERE email = 'your@email.com';
```

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint             | Description         |
|--------|----------------------|---------------------|
| POST   | /api/auth/register   | Register new user   |
| POST   | /api/auth/login      | Login               |
| GET    | /api/auth/profile    | Get profile         |
| PUT    | /api/auth/profile    | Update profile      |

### Assessment
| Method | Endpoint                   | Description          |
|--------|----------------------------|----------------------|
| GET    | /api/assessment/questions  | Get all questions    |
| POST   | /api/assessment/submit     | Submit assessment    |
| GET    | /api/assessment/history    | Assessment history   |

### Mood
| Method | Endpoint            | Description      |
|--------|---------------------|------------------|
| POST   | /api/mood/add       | Log mood entry   |
| GET    | /api/mood/history   | Mood history     |
| GET    | /api/mood/stats     | Mood statistics  |
| DELETE | /api/mood/:id       | Delete entry     |

### Journal
| Method | Endpoint              | Description       |
|--------|-----------------------|-------------------|
| POST   | /api/journal/add      | Add journal entry |
| GET    | /api/journal/list     | List journals     |
| PUT    | /api/journal/:id      | Update entry      |
| DELETE | /api/journal/:id      | Delete entry      |

---

## ⚕️ Crisis Resources (India)

- **iCall**: 9152987821
- **Vandrevala Foundation**: 1860-2662-345
- **NIMHANS**: 080-46110007

---

## ⚠️ Disclaimer

This application is for **educational purposes only** as part of an MCA Major Project.
It does **not** provide medical diagnosis or replace professional mental health care.
Always consult a qualified mental health professional.

---

*Built with ❤️ as MCA Major Project*
