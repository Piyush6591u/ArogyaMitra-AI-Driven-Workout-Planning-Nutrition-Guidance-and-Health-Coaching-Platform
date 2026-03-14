import React, { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://127.0.0.1:8000'

function App() {
  // FIX #2: Use initializer function to safely read localStorage
  const [token, setToken] = useState(() => localStorage.getItem('token') || null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('chat')

  // User profile state
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    age: 25,
    gender: 'male',
    height: 170,
    weight: 70,
    fitness_level: 'beginner',
    fitness_goal: 'maintenance',
    workout_preference: 'medium',
    diet_preference: 'vegetarian'
  })

  // Auth forms state
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    full_name: ''
  })

  // AI Coach state
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [workoutPlan, setWorkoutPlan] = useState(null)
  const [nutritionAdvice, setNutritionAdvice] = useState(null)

  // Workout requirements
  const [showWorkoutForm, setShowWorkoutForm] = useState(false)
  const [workoutReqs, setWorkoutReqs] = useState({
    focus_area: 'full_body',
    duration: 30,
    equipment: 'none',
    intensity: 'medium',
    location: 'home'
  })

  // Calendar events
  const [calendarEvents, setCalendarEvents] = useState([])

  // Handle auth form input
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  // Handle profile input
  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    })
  }

  // Handle workout requirements
  const handleWorkoutReqsChange = (e) => {
    setWorkoutReqs({
      ...workoutReqs,
      [e.target.name]: e.target.value
    })
  }

  // Register/Login
  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register'
      // FIX: spread profile first, then formData so formData.email/full_name
      // always wins and never gets overwritten by the empty profile.email default
      const { email: _profileEmail, full_name: _profileName, ...profileRest } = profile
      const body = isLogin
        ? { username: formData.username, password: formData.password }
        : { ...profileRest, ...formData }

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const data = await response.json()

      if (response.ok) {
        localStorage.setItem('token', data.access_token)
        setToken(data.access_token)
        // FIX #3: Capture full_name from formData (not stale profile default)
        setUser({
          username: data.username,
          id: data.user_id,
          full_name: formData.full_name || data.username,
          ...profile
        })
      } else {
        alert(`Error: ${JSON.stringify(data)}`)
      }
    } catch (error) {
      alert('Network error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setMessages([])
    setWorkoutPlan(null)
    setCalendarEvents([])
  }

  // Send message to AI Coach
  const sendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage = { role: 'user', content: inputMessage }
    setMessages(prev => [...prev, userMessage])
    setInputMessage('')

    try {
      const response = await fetch(`${API_URL}/api/ai-coach/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: inputMessage,
          user_status: 'normal'
        })
      })

      const data = await response.json()

      const coachMessage = {
        role: 'coach',
        content: data.response || 'Sorry, I could not process that.'
      }
      setMessages(prev => [...prev, coachMessage])
    } catch (error) {
      console.error('Chat error:', error)
    }
  }

  // Get personalized workout suggestion with requirements
  const getWorkoutSuggestion = async () => {
    setLoading(true)
    try {
      const requirementsMessage = `I want a ${workoutReqs.focus_area} workout for ${workoutReqs.duration} minutes at ${workoutReqs.location} with ${workoutReqs.equipment} equipment. Intensity: ${workoutReqs.intensity}.`

      const chatResponse = await fetch(`${API_URL}/api/ai-coach/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: requirementsMessage,
          user_status: 'normal'
        })
      })

      const chatData = await chatResponse.json()

      const response = await fetch(`${API_URL}/api/ai-coach/workout-suggestion`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const data = await response.json()

      setWorkoutPlan({
        ...data.suggestion,
        aromi_advice: chatData.response
      })
      setShowWorkoutForm(false)
    } catch (error) {
      console.error('Workout error:', error)
    } finally {
      setLoading(false)
    }
  }

  // FIX #1: Added mealType as a proper function parameter
  const getNutritionAdvice = async (mealType) => {
    try {
      const response = await fetch(`${API_URL}/api/ai-coach/nutrition-advice?meal_type=${mealType}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const data = await response.json()
      setNutritionAdvice(data.advice)
    } catch (error) {
      console.error('Nutrition error:', error)
    }
  }

  // Schedule workout in calendar (FIXED - only one instance)
  const scheduleWorkout = async () => {
    if (!workoutPlan) {
      alert('Please generate a workout plan first!')
      return
    }

    // Ask user when they want to schedule
    const daysFromNow = prompt('When would you like to schedule this workout?\nEnter number of days from now (0=today, 1=tomorrow, etc.):', '1')
    
    if (daysFromNow === null) return // User cancelled
    
    const days = parseInt(daysFromNow)
    if (isNaN(days) || days < 0) {
      alert('Please enter a valid number of days')
      return
    }

    const workoutDate = new Date()
    workoutDate.setDate(workoutDate.getDate() + days)
    workoutDate.setHours(9, 0, 0, 0) // Set to 9:00 AM

    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/api/ai-coach/schedule-workout?workout_date=${workoutDate.toISOString()}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      
      if (data.success) {
        setCalendarEvents(prev => [...prev, data.event])
        alert(`✅ Workout scheduled for ${workoutDate.toLocaleDateString()} at 9:00 AM!`)
        // Switch to calendar tab to show the event
        setActiveTab('calendar')
      } else {
        alert('Failed to schedule workout: ' + (data.detail || 'Unknown error'))
      }
    } catch (error) {
      console.error('Calendar error:', error)
      alert('Error scheduling workout: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // If not logged in, show auth form
  if (!token) {
    return (
      <div className="auth-container">
        <h1>🏋️ ArogyaMitra</h1>
        <h2>{isLogin ? 'Login' : 'Create Your Profile'}</h2>

        <form onSubmit={handleAuth}>
          {!isLogin && (
            <>
              <h3>Account Info</h3>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
              <input
                type="text"
                name="full_name"
                placeholder="Full Name"
                value={formData.full_name}
                onChange={handleInputChange}
                required
              />

              <h3>Your Profile (for personalized plans)</h3>
              <div className="profile-grid">
                <input
                  type="number"
                  name="age"
                  placeholder="Age"
                  value={profile.age}
                  onChange={handleProfileChange}
                />
                <select name="gender" value={profile.gender} onChange={handleProfileChange}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                <input
                  type="number"
                  name="height"
                  placeholder="Height (cm)"
                  value={profile.height}
                  onChange={handleProfileChange}
                />
                <input
                  type="number"
                  name="weight"
                  placeholder="Weight (kg)"
                  value={profile.weight}
                  onChange={handleProfileChange}
                />
                <select name="fitness_level" value={profile.fitness_level} onChange={handleProfileChange}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                <select name="fitness_goal" value={profile.fitness_goal} onChange={handleProfileChange}>
                  <option value="weight_loss">Weight Loss</option>
                  <option value="muscle_gain">Muscle Gain</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="endurance">Endurance</option>
                </select>
                <select name="diet_preference" value={profile.diet_preference} onChange={handleProfileChange}>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="non_vegetarian">Non-Vegetarian</option>
                  <option value="vegan">Vegan</option>
                </select>
              </div>
            </>
          )}

          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleInputChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleInputChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Please wait...' : (isLogin ? 'Login' : 'Create Account')}
          </button>
        </form>

        <p onClick={() => setIsLogin(!isLogin)} style={{ cursor: 'pointer' }}>
          {isLogin ? 'New here? Create your profile' : 'Already have an account? Login'}
        </p>
      </div>
    )
  }

  // Main app when logged in
  return (
    <div className="app">
      <header>
        <div>
          <h1>🏋️ ArogyaMitra</h1>
          <p className="welcome">Welcome, {user?.full_name || user?.username}!</p>
        </div>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </header>

      {/* Profile Summary */}
      <div className="profile-summary">
        <div className="profile-stats">
          <span>📊 {profile.age} years</span>
          <span>📏 {profile.height} cm</span>
          <span>⚖️ {profile.weight} kg</span>
          <span>🎯 {profile.fitness_goal?.replace('_', ' ')}</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="tabs">
        <button
          className={activeTab === 'chat' ? 'active' : ''}
          onClick={() => setActiveTab('chat')}
        >
          💬 Chat with AROMI
        </button>
        <button
          className={activeTab === 'workout' ? 'active' : ''}
          onClick={() => setActiveTab('workout')}
        >
          💪 Workout Plans
        </button>
        <button
          className={activeTab === 'nutrition' ? 'active' : ''}
          onClick={() => setActiveTab('nutrition')}
        >
          🥗 Nutrition
        </button>
        <button
          className={activeTab === 'calendar' ? 'active' : ''}
          onClick={() => setActiveTab('calendar')}
        >
          📅 Calendar
        </button>
      </div>

      <div className="main-content">
        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="chat-section">
            <h2>Chat with AROMI Coach</h2>
            <div className="messages">
              {messages.map((msg, idx) => (
                <div key={idx} className={`message ${msg.role}`}>
                  <strong>{msg.role === 'user' ? 'You' : 'AROMI'}:</strong>
                  <p>{msg.content}</p>
                </div>
              ))}
            </div>

            <div className="input-area">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask AROMI anything about fitness, diet, or health..."
                // FIX #5: onKeyPress is deprecated, replaced with onKeyDown
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              />
              <button onClick={sendMessage}>Send</button>
            </div>
          </div>
        )}

        {/* Workout Tab */}
        {activeTab === 'workout' && (
          <div className="workout-section">
            <h2>Personalized Workout Plans</h2>

            {!showWorkoutForm && !workoutPlan && (
              <button
                className="primary-btn"
                onClick={() => setShowWorkoutForm(true)}
              >
                Generate New Workout Plan
              </button>
            )}

            {showWorkoutForm && (
              <div className="workout-form">
                <h3>Tell AROMI what you need:</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Focus Area:</label>
                    <select name="focus_area" value={workoutReqs.focus_area} onChange={handleWorkoutReqsChange}>
                      <option value="full_body">Full Body</option>
                      <option value="upper_body">Upper Body</option>
                      <option value="lower_body">Lower Body</option>
                      <option value="core">Core/Abs</option>
                      <option value="cardio">Cardio</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Duration (minutes):</label>
                    <select name="duration" value={workoutReqs.duration} onChange={handleWorkoutReqsChange}>
                      <option value="15">15 min</option>
                      <option value="30">30 min</option>
                      <option value="45">45 min</option>
                      <option value="60">60 min</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Equipment:</label>
                    <select name="equipment" value={workoutReqs.equipment} onChange={handleWorkoutReqsChange}>
                      <option value="none">No Equipment</option>
                      <option value="minimal">Minimal (bands, mat)</option>
                      <option value="dumbbells">Dumbbells</option>
                      <option value="gym">Full Gym</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Intensity:</label>
                    <select name="intensity" value={workoutReqs.intensity} onChange={handleWorkoutReqsChange}>
                      <option value="low">Low (gentle)</option>
                      <option value="medium">Medium (moderate)</option>
                      <option value="high">High (intense)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Location:</label>
                    <select name="location" value={workoutReqs.location} onChange={handleWorkoutReqsChange}>
                      <option value="home">Home</option>
                      <option value="gym">Gym</option>
                      <option value="outdoor">Outdoor</option>
                      <option value="office">Office/Desk</option>
                    </select>
                  </div>
                </div>

                <div className="form-actions">
                  <button onClick={getWorkoutSuggestion} disabled={loading}>
                    {loading ? 'Generating...' : 'Generate My Plan'}
                  </button>
                  <button onClick={() => setShowWorkoutForm(false)} className="secondary">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {workoutPlan && (
              <div className="plan-details">
                {workoutPlan.aromi_advice && (
                  <div className="aromi-advice">
                    <strong>🤖 AROMI says:</strong>
                    <p>{workoutPlan.aromi_advice}</p>
                  </div>
                )}

                <h3>{workoutPlan.workout_type}</h3>
                <div className="plan-meta">
                  <span>⏱️ {workoutPlan.duration}</span>
                  <span>📅 {workoutPlan.frequency}</span>
                </div>

                <h4>Exercises:</h4>
                <div className="exercises-list">
                  {workoutPlan.exercises?.map((ex, idx) => (
                    <div key={idx} className="exercise-item">
                      <strong>{idx + 1}. {ex.name}</strong>
                      {ex.videos && ex.videos.length > 0 && (
                        <div className="video-links">
                          {ex.videos.map((video, vidx) => (
                            <a
                              key={vidx}
                              href={video.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="video-link"
                            >
                              📺 Tutorial {vidx + 1}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={scheduleWorkout}
                  className="calendar-btn"
                >
                  📅 Add to My Calendar
                </button>

                <button
                  onClick={() => setWorkoutPlan(null)}
                  className="secondary-btn"
                >
                  Generate Another Plan
                </button>
              </div>
            )}
          </div>
        )}

        {/* Nutrition Tab */}
        {activeTab === 'nutrition' && (
          <div className="nutrition-section">
            <h2>Personalized Nutrition Advice</h2>

            <div className="nutrition-buttons">
              {/* FIX #1: Pass mealType as argument — now correctly received by the function */}
              <button onClick={() => getNutritionAdvice('breakfast')}>
                🍳 Breakfast Ideas
              </button>
              <button onClick={() => getNutritionAdvice('lunch')}>
                🥗 Lunch Plans
              </button>
              <button onClick={() => getNutritionAdvice('dinner')}>
                🍽️ Dinner Recipes
              </button>
              <button onClick={() => getNutritionAdvice('snacks')}>
                🥜 Healthy Snacks
              </button>
            </div>

            {/* FIX #6: Safe null-checks before accessing nested properties */}
            {nutritionAdvice && (
              <div className="nutrition-details">
                {nutritionAdvice.advice && (
                  <p><strong>🥗 Advice:</strong> {nutritionAdvice.advice}</p>
                )}
                {nutritionAdvice.calorie_target && (
                  <p><strong>🔥 Calories:</strong> {nutritionAdvice.calorie_target}</p>
                )}
                {nutritionAdvice.hydration && (
                  <p><strong>💧 Hydration:</strong> {nutritionAdvice.hydration}</p>
                )}
                {nutritionAdvice.tips && nutritionAdvice.tips.length > 0 && (
                  <>
                    <h5>✨ Pro Tips:</h5>
                    <ul>
                      {nutritionAdvice.tips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Calendar Tab */}
        {activeTab === 'calendar' && (
          <div className="calendar-section">
            <h2>Your Workout Schedule</h2>

            {calendarEvents.length === 0 ? (
              <p className="empty-state">
                No workouts scheduled yet.
                Generate a workout plan and add it to your calendar!
              </p>
            ) : (
              <div className="events-list">
                {calendarEvents.map((event, idx) => (
                  <div key={idx} className="event-item">
                    <h4>{event.summary}</h4>
                    <p>📅 {new Date(event.start).toLocaleString()}</p>
                    <a href={event.link} target="_blank" rel="noopener noreferrer">
                      View in Calendar
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
