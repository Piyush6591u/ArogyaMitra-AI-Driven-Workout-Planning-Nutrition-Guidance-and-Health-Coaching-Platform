from app.routers import auth, ai_coach
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
from app.routers import ai_coach
import os
from dotenv import load_dotenv

load_dotenv()

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ArogyaMitra API", 
    description="Fitness & Nutrition Assistant with AI Coach",
    version="1.0.0"
)

# Configure CORS
origins = eval(os.getenv("CORS_ORIGINS", '["http://localhost:5173", "http://localhost:3000"]'))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)#
app.include_router(ai_coach.router)

@app.get("/")
def root():
    return {
        "message": "Welcome to ArogyaMitra API", 
        "status": "healthy",
        "version": "1.0.0",
        "features": ["AI Coach", "Workout Plans", "Nutrition Advice"]
    }

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy", 
        "environment": os.getenv("ENVIRONMENT", "development"),
        "ai_coach": "available"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000, reload=True)
