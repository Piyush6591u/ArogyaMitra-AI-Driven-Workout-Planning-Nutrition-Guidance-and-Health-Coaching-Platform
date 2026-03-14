import os
import json
from typing import Optional, Dict, Any, List
from groq import Groq
from dotenv import load_dotenv
from app.services.youtube_service import youtube_service

load_dotenv()

class AIAgent:
    def __init__(self):
        self.groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    
    async def get_coach_response(
        self,
        message: str,
        user_data: Dict[str, Any],
        workout_plan: Optional[Dict] = None,
        nutrition_plan: Optional[Dict] = None
    ) -> str:
        try:
            context = f"""
            User Profile:
            - Name: {user_data.get('full_name', 'User')}
            - Fitness Level: {user_data.get('fitness_level', 'beginner')}
            - Goal: {user_data.get('fitness_goal', 'maintenance')}
            """
            
            completion = self.groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": f"You are AROMI, an AI fitness coach. Context: {context}"},
                    {"role": "user", "content": message}
                ],
                temperature=0.7,
                max_tokens=500
            )
            return completion.choices[0].message.content
        except Exception as e:
            return f"I'm having trouble connecting right now. Error: {str(e)}"
    
    async def suggest_workout(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Get workout suggestion with YouTube videos"""
        try:
            print("🎯 Generating workout suggestion...")  # Debug log
            
            # Get AI workout suggestion
            completion = self.groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {
                        "role": "system", 
                        "content": f"""Create a workout plan for a {user_data.get('fitness_level', 'beginner')} level person 
                        whose goal is {user_data.get('fitness_goal', 'maintenance')}.
                        
                        Return ONLY a JSON object with:
                        - workout_type: string (e.g., "Full Body Strength", "Cardio", etc.)
                        - exercises: array of 5-6 specific exercise names (e.g., "Push-ups", "Squats", "Planks")
                        
                        Example format:
                        {{"workout_type": "Full Body Workout", "exercises": ["Push-ups", "Squats", "Planks", "Lunges", "Rows"]}}"""
                    }
                ],
                temperature=0.7,
                response_format={"type": "json_object"}
            )
            
            # Parse the response
            workout = json.loads(completion.choices[0].message.content)
            print(f"🤖 AI suggested: {workout}")  # Debug log
            
            # Add YouTube videos to each exercise
            exercises_with_videos = []
            for exercise in workout.get('exercises', []):
                print(f"📹 Fetching videos for: {exercise}")  # Debug log
                videos = youtube_service.get_workout_playlist(exercise)
                exercises_with_videos.append({
                    'name': exercise,
                    'videos': videos
                })
                print(f"   Found {len(videos)} videos")  # Debug log
            
            result = {
                'workout_type': workout.get('workout_type', 'General Fitness'),
                'exercises': exercises_with_videos,
                'frequency': '3-4 times per week',
                'duration': '30-45 minutes per session'
            }
            
            print(f"✅ Final result with {len(exercises_with_videos)} exercises")  # Debug log
            return result
            
        except Exception as e:
            print(f"❌ Error in suggest_workout: {str(e)}")  # Debug log
            # Fallback with videos
            return {
                'workout_type': 'General Fitness',
                'exercises': [
                    {
                        'name': 'Push-ups',
                        'videos': youtube_service.get_workout_playlist('push-ups')
                    },
                    {
                        'name': 'Squats',
                        'videos': youtube_service.get_workout_playlist('squats')
                    },
                    {
                        'name': 'Planks',
                        'videos': youtube_service.get_workout_playlist('planks')
                    }
                ],
                'frequency': '3 times per week',
                'duration': '30 minutes'
            }
    
    async def adjust_plan(self, reason, duration_days, current_plan, user_data):
        return {"plan": current_plan, "suggestions": f"Adjust for {reason}", "notes": f"For {duration_days} days"}
    
    async def get_nutrition_advice(self, user_data, meal_type=None):
        return {"advice": "Eat balanced meals", "tips": ["Stay hydrated"]}

# Create global instance
ai_agent = AIAgent()
