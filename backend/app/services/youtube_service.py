"""Stub YouTube service used by the AI coach.

This module provides a small helper that returns a handful of placeholder
video links for a given exercise. It exists to allow the backend to run
without requiring a YouTube API key or additional configuration.
"""

from typing import List, Dict


def get_workout_playlist(exercise: str) -> List[Dict[str, str]]:
    """Return a placeholder list of video references for the given exercise."""
    # In a real implementation, this would query the YouTube Data API.
    # For now we return a simple placeholder response.
    return [
        {
            "title": f"{exercise.title()} workout guide",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        }
    ]


# Export a singleton-like object to match the expected import pattern.
youtube_service = type("YouTubeService", (), {"get_workout_playlist": staticmethod(get_workout_playlist)})()
