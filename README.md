# 🏋️ AI-Powered Fitness Buddy

A full-stack fitness tracking application with AI-powered workout generation, automated SMS notifications, and comprehensive progress analytics.

## ✨ Features

### 🤖 AI-Powered Features
- **AI Workout Generator** - Personalized workout plans using Google Gemini AI
- **AI Fitness Coach** - Ask fitness questions and get instant AI-powered advice
- **Smart Recommendations** - Workouts tailored to your fitness level and goals

### 📊 Progress Tracking
- **Step Counter** - Track daily steps with automatic calorie calculation
- **Workout History** - Complete database of all completed workouts
- **Progress Analytics** - Weekly charts for steps, calories, and workouts
- **Activity Feed** - Chronological view of all fitness activities

### 📱 SMS Notifications (via Twilio)
- **Auto-Triggered Notifications** - Automatic SMS on workout completion
- **Scheduled Reminders** - Set custom workout reminders (time + days of week)
- **Daily Motivation** - Schedule motivational messages
- **Manual Notifications** - Send on-demand fitness reminders

### 💪 Workout Management
- **Pre-built Workouts** - Categorized by level (beginner/intermediate/advanced) and goal
- **Custom Workouts** - Create your own workout routines
- **Exercise Tracking** - Log duration, calories, and exercises
- **Real-time Updates** - Progress syncs across devices

### 🔐 Authentication & Security
- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - Bcrypt encryption
- **Protected Routes** - Private user data
- **Phone Verification** - Required for SMS features

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Recharts** - Data visualization
- **Lucide Icons** - Beautiful icon library
- **Vite** - Lightning-fast build tool

### Backend
- **Node.js + Express** - REST API server
- **MongoDB Atlas** - Cloud database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing

### AI & Notifications
- **Google Gemini AI** - Generative AI for workouts and coaching
- **Twilio** - SMS notifications
- **Node-Cron** - Scheduled task automation

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- MongoDB Atlas account (free tier works)
- Twilio account (free trial works)
- Google Gemini API key (free tier available)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/AI-Powered-Fitness-Buddy.git
cd AI-Powered-Fitness-Buddy
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
GEMINI_API_KEY=your_gemini_api_key_here
TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fitness-buddy
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

4. **Start the backend server**
```bash
node server.js
```

5. **Start the frontend (in a new terminal)**
```bash
npm run dev
```

6. **Open in browser**
```
http://localhost:5173
```

## 📖 Getting API Keys

### Google Gemini AI
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key to your `.env` file

### Twilio
1. Sign up at [Twilio](https://www.twilio.com/try-twilio)
2. Get your free trial account
3. Copy Account SID and Auth Token from the dashboard
4. Get a free phone number
5. Add all three to your `.env` file

### MongoDB Atlas
1. Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Get your connection string
5. Replace `<username>` and `<password>` in the connection string
6. Add to `.env` file

## 📂 Project Structure

```
AI-Powered-Fitness-Buddy/
├── src/                      # Frontend React app
│   ├── components/          # Reusable components
│   ├── pages/               # Page components
│   ├── context/             # React context (Auth)
│   └── services/            # API services
├── models/                   # MongoDB schemas
│   ├── User.js
│   ├── Workout.js
│   └── Progress.js
├── routes/                   # Express API routes
│   ├── auth.js
│   ├── workout.js
│   ├── progress.js
│   └── notifications.js
├── services/                 # Backend services
│   └── notificationScheduler.js
├── middleware/               # Express middleware
│   └── auth.js
├── server.js                 # Express server
├── twilioService.js          # Twilio SMS integration
└── package.json
```

## 🔑 Key Features Explained

### Step Calorie Tracking
- **Automatic Calculation**: 1000 steps ≈ 40 calories
- **Database Synced**: Persists across devices
- **Real-time Updates**: Instant feedback on dashboard

### Scheduled Notifications
- **Cron-based**: Uses `node-cron` for reliability
- **Customizable**: Set time and days of week
- **Persistent**: Survives server restarts

### AI Workout Generation
- **Personalized**: Based on fitness level and goals
- **Variety**: Multiple workout options generated
- **Detailed**: Includes exercises, duration, and calories

## 🎯 Usage

### First Time Setup
1. Sign up with email, password, and phone number
2. Complete your fitness profile (age, weight, height, etc.)
3. Set your fitness level (beginner/intermediate/advanced)
4. Choose your goal (weight loss/muscle gain/endurance)

### Daily Workflow
1. **Track Steps**: Use the step counter on dashboard
2. **Complete Workouts**: Choose recommended or AI-generated workouts
3. **View Progress**: Check weekly charts and activity feed
4. **Get Coaching**: Ask AI fitness coach any questions

### Setting Up Notifications
1. Go to **Notifications** page
2. Toggle on **Workout Reminder** or **Daily Motivation**
3. Set your preferred time
4. For workout reminders, select days of the week
5. Click **Save Schedule Settings**

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update` - Update user profile

### Workouts
- `POST /api/workouts` - Save completed workout
- `GET /api/workouts` - Get workout history
- `GET /api/workouts/stats` - Get workout statistics

### Progress
- `GET /api/progress/today` - Get today's progress
- `POST /api/progress/steps` - Add steps
- `POST /api/progress` - Update progress metrics
- `GET /api/progress/weekly` - Get weekly data

### Notifications
- `GET /api/notifications/settings` - Get notification preferences
- `PUT /api/notifications/settings` - Update preferences
- `POST /api/notifications/test` - Send test notification

### AI
- `POST /api/chat` - Chat with AI coach
- `POST /api/generate-workout` - Generate AI workout
- `POST /api/coach-advice` - Get AI fitness advice

## 🔧 Configuration

### Port Configuration
- Frontend: `5173` (Vite default)
- Backend: `5001`

To change ports, update:
- `vite.config.js` for frontend
- `server.js` for backend

### Timezone for Notifications
Default: `America/New_York`

To change, edit `services/notificationScheduler.js`:
```javascript
timezone: 'Your/Timezone'
```

## 🐛 Troubleshooting

### Frontend not loading
- Clear browser cache
- Check console for errors
- Verify backend is running on port 5001

### SMS not sending
- Verify Twilio credentials in `.env`
- Check phone number format (+1234567890)
- Check Twilio console for errors

### AI not responding
- Verify Gemini API key is valid
- Check API quota/rate limits
- Try regenerating API key

### Database connection failed
- Verify MongoDB Atlas connection string
- Check network access settings in Atlas
- Ensure IP is whitelisted

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

**Built with ❤️ using React, Node.js, MongoDB, and AI**
