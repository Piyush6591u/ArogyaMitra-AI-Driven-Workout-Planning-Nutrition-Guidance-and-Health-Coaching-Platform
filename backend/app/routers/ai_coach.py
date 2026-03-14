from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

from app.core.database import get_db
from app.auth.auth import get_current_user
from app.models.models import User
from app.services.ai_agent import ai_agent

router = APIRouter(prefix="/api/ai-coach", tags=["AI Coach"])

class ArogyaCoachMessage(BaseModel):
    message: str
    user_status: Optional[str] = "normal"  # normal, traveling, sick
    workout_plan: Optional[Dict[str, Any]] = None
    nutrition_plan: Optional[Dict[str, Any]] = None

class DynamicPlanAdjustmentRequest(BaseModel):
    reason: str  # "travel", "health_issue", "time_constraint", etc.
    duration_days: int  # How many days will this affect
    current_plan: Dict[str, Any]  # User's current plan
    user_data: Dict[str, Any]  # User profile data

class DynamicPlanAdjustmentResponse(BaseModel):
    adjusted_plan: Dict[str, Any]
    suggestions: str
    duration_days: int
    notes: Optional[str] = None

@router.post("/chat")
async def aromi_coach_chat(
    request: ArogyaCoachMessage,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Chat with Aromi - Your personal AI fitness coach
    """
    try:
        # Get user data for context
        user_data = {
            "id": current_user.id,
            "username": current_user.username,
            "full_name": current_user.full_name,
            "age": current_user.age,
            "gender": current_user.gender,
            "height": current_user.height,
            "weight": current_user.weight,
            "fitness_level": current_user.fitness_level,
            "fitness_goal": current_user.fitness_goal.value if current_user.fitness_goal else None,
            "workout_preference": current_user.workout_preference,
            "diet_preference": current_user.diet_preference,
            "user_status": request.user_status
        }
        
        # Get AI response
        response = await ai_agent.get_coach_response(
            message=request.message,
            user_data=user_data,
            workout_plan=request.workout_plan,
            nutrition_plan=request.nutrition_plan
        )
        
        return {
            "success": True,
            "response": response,
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing chat: {str(e)}"
        )

@router.post("/adjust-plan", response_model=DynamicPlanAdjustmentResponse)
async def adjust_plan_dynamically(
    request: DynamicPlanAdjustmentRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Dynamically adjust workout/nutrition plans based on user circumstances
    """
    try:
        # Get AI-powered plan adjustment
        adjusted_plan = await ai_agent.adjust_plan(
            reason=request.reason,
            duration_days=request.duration_days,
            current_plan=request.current_plan,
            user_data=request.user_data
        )
        
        return DynamicPlanAdjustmentResponse(
            adjusted_plan=adjusted_plan["plan"],
            suggestions=adjusted_plan["suggestions"],
            duration_days=request.duration_days,
            notes=adjusted_plan.get("notes", "Follow the adjusted plan for the specified duration.")
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error adjusting plan: {str(e)}"
        )

@router.get("/workout-suggestion")
async def get_workout_suggestion(
    current_user: User = Depends(get_current_user)
):
    """
    Get AI-powered workout suggestion based on user profile
    """
    try:
        user_data = {
            "fitness_level": current_user.fitness_level,
            "fitness_goal": current_user.fitness_goal.value if current_user.fitness_goal else None,
            "workout_preference": current_user.workout_preference,
            "age": current_user.age,
            "weight": current_user.weight,
            "height": current_user.height
        }
        
        suggestion = await ai_agent.suggest_workout(user_data)
        
        return {
            "success": True,
            "suggestion": suggestion,
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error getting workout suggestion: {str(e)}"
        )

@router.get("/nutrition-advice")
async def get_nutrition_advice(
    meal_type: Optional[str] = None,
    current_user: User = Depends(get_current_user)
):
    """
    Get AI-powered nutrition advice
    """
    try:
        user_data = {
            "age": current_user.age,
            "weight": current_user.weight,
            "height": current_user.height,
            "fitness_goal": current_user.fitness_goal.value if current_user.fitness_goal else None,
            "diet_preference": current_user.diet_preference
        }
        
        advice = await ai_agent.get_nutrition_advice(user_data, meal_type)
        
        return {
            "success": True,
            "advice": advice,
            "meal_type": meal_type or "general",
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error getting nutrition advice: {str(e)}"
        )

@router.post("/schedule-workout")
async def schedule_workout(
    workout_date: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Schedule a workout in Google Calendar (mock)"""
    from datetime import datetime
    import uuid
    
    try:
        # Parse the date
        date = datetime.fromisoformat(workout_date.replace('Z', '+00:00'))
        
        # Create a mock calendar event
        event = {
            "event_id": str(uuid.uuid4()),
            "summary": f"Workout with AROMI Coach",
            "description": "Personalized workout session",
            "start": date.isoformat(),
            "end": date.replace(hour=date.hour + 1).isoformat(),  # 1 hour later
            "link": "https://calendar.google.com",
            "status": "confirmed"
        }
        
        return {
            "success": True,
            "message": "Workout scheduled successfully",
            "event": event
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/schedule-workout")
async def schedule_workout(
    workout_date: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Schedule a workout in Google Calendar (mock)"""
    from datetime import datetime
    import uuid
    
    try:
        # Parse the date
        date = datetime.fromisoformat(workout_date.replace('Z', '+00:00'))
        
        # Create a mock calendar event
        event = {
            "event_id": str(uuid.uuid4()),
            "summary": f"Workout with AROMI Coach",
            "description": "Personalized workout session",
            "start": date.isoformat(),
            "end": date.replace(hour=date.hour + 1).isoformat(),  # 1 hour later
            "link": "https://calendar.google.com",
            "status": "confirmed"
        }
        
        return {
            "success": True,
            "message": "Workout scheduled successfully",
            "event": event
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
