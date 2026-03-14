from pydantic import BaseModel, EmailStr
from typing import Optional
from enum import Enum

# Enums for choices
class FitnessGoal(str, Enum):
    WEIGHT_LOSS = "weight_loss"
    MUSCLE_GAIN = "muscle_gain"
    MAINTENANCE = "maintenance"
    ENDURANCE = "endurance"
    STRENGTH = "strength"

class WorkoutPreference(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"

class DietPreference(str, Enum):
    VEGETARIAN = "vegetarian"
    NON_VEGETARIAN = "non_vegetarian"
    VEGAN = "vegan"
    PESCATARIAN = "pescatarian"
    KETO = "keto"

# User registration model
class UserRegister(BaseModel):
    email: EmailStr
    username: str
    password: str
    full_name: str
    age: Optional[int] = None
    gender: Optional[str] = None
    height: Optional[float] = None
    weight: Optional[float] = None
    fitness_level: Optional[str] = "beginner"
    fitness_goal: Optional[FitnessGoal] = FitnessGoal.MAINTENANCE
    workout_preference: Optional[WorkoutPreference] = WorkoutPreference.HIGH
    diet_preference: Optional[DietPreference] = DietPreference.VEGETARIAN

# User login model
class UserLogin(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    password: str

# User response model (what we send back, excluding password)
class UserResponse(BaseModel):
    id: int
    email: EmailStr
    username: str
    full_name: str
    age: Optional[int] = None
    gender: Optional[str] = None
    fitness_level: str
    fitness_goal: FitnessGoal
    
    class Config:
        from_attributes = True

# Token models
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
