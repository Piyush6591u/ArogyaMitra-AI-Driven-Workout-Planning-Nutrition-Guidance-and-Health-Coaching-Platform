# 🏋️ ArogyaMitra - AI-Powered Fitness & Nutrition Coach

<div align="center">
  <img src="https://img.shields.io/badge/Python-3.10+-blue.svg" alt="Python 3.10+">
  <img src="https://img.shields.io/badge/FastAPI-0.115.0-green.svg" alt="FastAPI">
  <img src="https://img.shields.io/badge/React-18.3.1-61dafb.svg" alt="React">
  <img src="https://img.shields.io/badge/Groq-LLaMA--3.3--70B-orange.svg" alt="Groq AI">
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT License">
</div>

<p align="center">
  <strong>Your Personal AI Fitness Coach with Real-time Workout Videos & Nutrition Planning</strong>
</p>

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🤖 **AROMI AI Coach** | Powered by Groq LLaMA-3.3-70B for intelligent, context-aware fitness guidance |
| 💪 **Personalized Workouts** | AI-generated workout plans based on your goals, equipment, and fitness level |
| 📺 **YouTube Integration** | Automatic video tutorials for every exercise from qualified trainers |
| 🥗 **Nutrition Planning** | Personalized meal plans with dietary preference support (veg/non-veg/vegan) |
| 📅 **Calendar Sync** | Schedule workouts and get reminders |
| 🔐 **JWT Authentication** | Secure user registration and login system |
| 📊 **Profile Management** | Track age, weight, height, fitness level, and goals |

## 🚀 Live Demo

- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:8000/docs`
- **API Documentation**: Interactive Swagger UI at `/docs`

## 📋 Prerequisites

Before you begin, ensure you have installed:
- **Python 3.10+** - [Download](https://www.python.org/downloads/)
- **Node.js 18+** - [Download](https://nodejs.org/)
- **npm 9+** (comes with Node.js)
- **Git** - [Download](https://git-scm.com/downloads)

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI
- **Database**: SQLite (development)
- **Authentication**: JWT with bcrypt
- **AI Integration**: Groq LLaMA-3.3-70B
- **External APIs**: YouTube Data API v3

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Custom CSS with responsive design
- **HTTP Client**: Fetch API
- **State Management**: React Hooks

## 📦 Installation

### 1. Clone the repository

git clone https://github.com/Amannnrt/ArogyaMitra-AI-Driven-Workout-Planning-Nutrition-Guidance-and-Health-Coaching-Platform.git
cd ArogyaMitra

## 🔧 Backend Setup

### 2. Backend Setup


# Navigate to backend directory
cd backend

# Create Python virtual environment
python -m venv venv

# Activate virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
# .\venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Create environment file from example
cp .env.example .env

# Edit .env with your API keys
nano .env
# or use: vim .env

## 🔑 Environment Variables Configuration

### 3. Environment Variables Setup

Create a `.env` file in the `backend` directory with the following variables:

env
### Database Configuration
DATABASE_URL=sqlite:///./arogyamitra.db
SECRET_KEY=your-super-secret-key-change-this

### Application Settings
ENVIRONMENT=development
DEBUG=True
CORS_ORIGINS=["http://localhost:5173", "http://localhost:3000"]

### AI Services - Groq API (Get from https://console.groq.com)
GROQ_API_KEY=gsk_your_groq_api_key_here

### Google Services - YouTube API (Get from https://console.cloud.google.com)
YOUTUBE_API_KEY=AIza_your_youtube_api_key_here


### Verify Your Configuration

To test if your environment variables are loaded correctly:


cd backend
python -c "
import os
from dotenv import load_dotenv
load_dotenv()
print('GROQ_API_KEY exists:', bool(os.getenv('GROQ_API_KEY')))
print('YOUTUBE_API_KEY exists:', bool(os.getenv('YOUTUBE_API_KEY')))
print('DATABASE_URL:', os.getenv('DATABASE_URL'))
"
This should show True for the API keys and your database URL.
