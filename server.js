import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";
import { sendSMS, sendWorkoutReminder, sendWorkoutComplete, sendDailyMotivation, isValidPhoneNumber } from "./twilioService.js";
import connectDB from "./config/database.js";
import authRoutes from "./routes/auth.js";
import workoutRoutes from "./routes/workout.js";
import progressRoutes from "./routes/progress.js";
import notificationRoutes from "./routes/notifications.js";
import { initializeScheduler } from "./services/notificationScheduler.js";

dotenv.config();

// Connect to MongoDB and initialize scheduler
connectDB().then(() => {
  initializeScheduler();
});

const app = express();

// 🌱 CORS BEFORE ROUTES
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Body parser BEFORE ROUTES
app.use(express.json());

// 🧩 FIXED: Health check placed after middleware
app.get("/health", (req, res) => {
  console.log("Health endpoint hit");
  res.status(200).json({
    status: "OK",
    message: "Backend is running",
    time: new Date()
  });
});

// Log all requests
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.url}`);
  next();
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Workout routes
app.use('/api/workouts', workoutRoutes);

// Progress routes
app.use('/api/progress', progressRoutes);

// Notification settings routes
app.use('/api/notifications', notificationRoutes);

// Use the latest stable Gemini model
const GEMINI_MODEL = "gemini-2.5-flash";

// Simple rate limiting (for free tier)
const requestQueue = [];
const RATE_LIMIT_WINDOW = 60000;
const MAX_REQUESTS_PER_WINDOW = 2;

function checkRateLimit() {
  const now = Date.now();
  
  while (requestQueue.length > 0 && now - requestQueue[0] > RATE_LIMIT_WINDOW) {
    requestQueue.shift();
  }
  
  if (requestQueue.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldestRequest = requestQueue[0];
    const waitTime = Math.ceil((RATE_LIMIT_WINDOW - (now - oldestRequest)) / 1000);
    return { allowed: false, waitTime };
  }
  
  requestQueue.push(now);
  return { allowed: true };
}

// Root health
app.get("/", (req, res) => {
  console.log("✅ Health check requested");
  res.json({
    status: "✅ Server is running!",
    apiKeySet: !!process.env.GEMINI_API_KEY,
    usingGemini: true,
    model: GEMINI_MODEL
  });
});

// Universal AI chat
app.post("/api/chat", async (req, res) => {
  console.log("🎯 /api/chat endpoint hit!");
  
  const rateLimitCheck = checkRateLimit();
  if (!rateLimitCheck.allowed) {
    return res.status(429).json({
      error: `Rate limit: Please wait ${rateLimitCheck.waitTime} seconds.`,
      waitTime: rateLimitCheck.waitTime
    });
  }
  
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 4096 }
        }),
      }
    );

    const data = await response.json();

    if (data.error) {
      return res.status(400).json({ error: data.error.message });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text || "No response.";

    return res.json({ reply });

  } catch (error) {
    return res.status(500).json({
      error: "Failed to connect to Gemini: " + error.message
    });
  }
});

// Generate workout
app.post("/api/generate-workout", async (req, res) => {
  console.log("🎯 /api/generate-workout endpoint hit!");
  
  const rateLimitCheck = checkRateLimit();
  if (!rateLimitCheck.allowed) {
    return res.status(429).json({
      error: `Rate limit: Please wait ${rateLimitCheck.waitTime} seconds.`,
      waitTime: rateLimitCheck.waitTime
    });
  }
  
  const { userProfile } = req.body;

  if (!userProfile) {
    return res.status(400).json({ error: "userProfile is required" });
  }

  const prompt = `Create 3 workout plans for: ${userProfile.fitnessLevel} level, goal: ${userProfile.goal}. 
Format JSON only.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 4096 }
        }),
      }
    );

    const data = await response.json();

    if (data.error) {
      return res.status(400).json({ error: data.error.message });
    }

    const textContent =
      data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

    const cleanedContent = textContent
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    return res.json({
      choices: [
        {
          message: {
            content: cleanedContent
          }
        }
      ]
    });

  } catch (error) {
    return res.status(500).json({
      error: "Failed to connect to Gemini: " + error.message
    });
  }
});

// Coach advice
app.post("/api/coach-advice", async (req, res) => {
  console.log("🎯 /api/coach-advice endpoint hit!");

  const rateLimitCheck = checkRateLimit();
  if (!rateLimitCheck.allowed) {
    return res.status(429).json({
      error: `Rate limit: Please wait ${rateLimitCheck.waitTime} seconds.`,
      waitTime: rateLimitCheck.waitTime
    });
  }

  const { question, userProfile } = req.body;

  if (!question || !userProfile) {
    return res.status(400).json({ error: "Missing question or userProfile" });
  }

  const prompt = `You are a helpful fitness coach. User level: ${userProfile.fitnessLevel}. Goal: ${userProfile.goal}. 
Answer under 150 words.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
        }),
      }
    );

    const data = await response.json();

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text || "No response.";

    return res.json({
      choices: [{ message: { content: reply } }]
    });

  } catch (error) {
    return res.status(500).json({
      error: "Failed to get coach advice: " + error.message
    });
  }
});

// SMS Notification endpoints
app.post("/api/send-notification", async (req, res) => {
  const { phoneNumber, message } = req.body;

  if (!phoneNumber || !message) {
    return res.status(400).json({
      error: "phoneNumber and message are required"
    });
  }

  if (!isValidPhoneNumber(phoneNumber)) {
    return res.status(400).json({
      error: "Invalid phone number format"
    });
  }

  try {
    const result = await sendSMS(phoneNumber, message);

    return res.json({
      success: true,
      messageSid: result.messageSid,
      status: result.status
    });

  } catch (error) {
    return res.status(500).json({
      error: "Failed to send notification: " + error.message
    });
  }
});

// Workout reminder
app.post("/api/send-workout-reminder", async (req, res) => {
  const { phoneNumber, workoutName } = req.body;

  if (!phoneNumber || !workoutName) {
    return res.status(400).json({
      error: "phoneNumber and workoutName are required"
    });
  }

  if (!isValidPhoneNumber(phoneNumber)) {
    return res.status(400).json({ error: "Invalid phone number format" });
  }

  try {
    const result = await sendWorkoutReminder(phoneNumber, workoutName);

    return res.json({
      success: true,
      messageSid: result.messageSid
    });

  } catch (error) {
    return res.status(500).json({
      error: "Failed to send workout reminder: " + error.message
    });
  }
});

// Workout complete
app.post("/api/send-workout-complete", async (req, res) => {
  const { phoneNumber, workoutName, calories } = req.body;

  if (!phoneNumber || !workoutName || !calories) {
    return res.status(400).json({
      error: "phoneNumber, workoutName, and calories are required"
    });
  }

  if (!isValidPhoneNumber(phoneNumber)) {
    return res.status(400).json({ error: "Invalid phone number format" });
  }

  try {
    const result = await sendWorkoutComplete(phoneNumber, workoutName, calories);

    return res.json({
      success: true,
      messageSid: result.messageSid
    });

  } catch (error) {
    return res.status(500).json({
      error: "Failed to send workout completion: " + error.message
    });
  }
});

// Daily motivation
app.post("/api/send-motivation", async (req, res) => {
  const { phoneNumber } = req.body;

  if (!phoneNumber) {
    return res.status(400).json({ error: "phoneNumber is required" });
  }

  if (!isValidPhoneNumber(phoneNumber)) {
    return res.status(400).json({ error: "Invalid phone number format" });
  }

  try {
    const result = await sendDailyMotivation(phoneNumber);

    return res.json({
      success: true,
      messageSid: result.messageSid
    });

  } catch (error) {
    return res.status(500).json({
      error: "Failed to send motivation: " + error.message
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Start server
// Start server - Render assigns the port
const PORT = process.env.PORT || 5001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n✅ Server running on port ${PORT}`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✅ Health check available at /health`);
});