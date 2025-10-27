// Set proxy environment variables before any imports
process.env.HTTP_PROXY = 'http://14a5230dbbae6:9470d3d513@178.210.242.186:12323';
process.env.HTTPS_PROXY = 'http://14a5230dbbae6:9470d3d513@178.210.242.186:12323';

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './database.js';
import authRoutes from './routes/auth.js';
import gameRoutes from './routes/games.js';
import betRoutes from './routes/bets.js';
import llmRoutes from './routes/llm.js';
import scorecardRoutes from './routes/scorecards.js';
import videoAnalysisRoutes from './routes/videoAnalysis.js';
import swingAnalysisAI from './routes/swingAnalysisAI.js';
import strategyAI from './routes/strategyAI.js';
import gpsAI from './routes/gpsAI.js';
import practiceAI from './routes/practiceAI.js';
import practiceSessionRoutes from './routes/practiceSession.js';
import clubRoutes from './routes/clubs.js';
import puttingTipsRoutes from './routes/puttingTips.js';
import tripPlansRoutes from './routes/tripPlans.js';
import uploadRoutes from './routes/upload.js';
import courseStrategyRoutes from './routes/courseStrategy.js';
import nutritionRoutes from './routes/nutrition.js';
import fitnessRoutes from './routes/fitness.js';
import weatherRoutes from './routes/weather.js';
import tournamentRoutes from './routes/tournaments.js';
import teeTimeRoutes from './routes/teeTimes.js';
// import { startScheduledTasks, generateMonthlyTip } from './scheduledTasks.js';

dotenv.config();

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/games', gameRoutes);
app.use('/api', betRoutes);
app.use('/api/llm', llmRoutes);
app.use('/api/scorecards', scorecardRoutes);
app.use('/api/video-analyses', videoAnalysisRoutes);
app.use('/api/swing-ai', swingAnalysisAI);
app.use('/api/ai', swingAnalysisAI); // Legacy endpoint support
app.use('/api/strategy-ai', strategyAI);
app.use('/api/gps-ai', gpsAI);
app.use('/api/practice-ai', practiceAI);
app.use('/api/practice-sessions', practiceSessionRoutes);
app.use('/api/user/clubs', clubRoutes);
app.use('/api/putting-tips', puttingTipsRoutes);
app.use('/api/trip-plans', tripPlansRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/course-strategies', courseStrategyRoutes);
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/fitness', fitnessRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/tee-times', teeTimeRoutes);

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Legacy and other endpoints
app.get('/api/courses', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM courses ORDER BY name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/equipment', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM equipment ORDER BY category, name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Mock endpoints removed - using real AI analysis

app.get('/api/weather/:lat/:lon', (req, res) => {
  res.json({
    temperature: 72,
    condition: 'Partly Cloudy',
    windSpeed: 8,
    windDirection: 'SW',
    humidity: 65
  });
});

app.get('/api/user/clubs', (req, res) => {
  res.json([
    { name: 'Driver', distance: 250 },
    { name: '7 Iron', distance: 150 },
    { name: 'PW', distance: 100 }
  ]);
});

// Initialize database tables
const initDatabase = async () => {
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS video_analyses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_email VARCHAR(255) NOT NULL,
        video_url TEXT NOT NULL,
        analysis_type VARCHAR(50) NOT NULL,
        ai_analysis JSON NOT NULL,
        analysis_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await db.execute(`
      CREATE TABLE IF NOT EXISTS practice_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_email VARCHAR(255) NOT NULL,
        session_type VARCHAR(100) NOT NULL,
        duration INT NOT NULL,
        drills_completed JSON NOT NULL,
        notes TEXT,
        session_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await db.execute(`
      CREATE TABLE IF NOT EXISTS user_clubs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        user_email VARCHAR(255) NOT NULL,
        club_name VARCHAR(100) NOT NULL,
        club_type VARCHAR(50) DEFAULT 'iron',
        distance_yards INT NOT NULL,
        loft DECIMAL(4,1),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    await db.execute(`
      CREATE TABLE IF NOT EXISTS putting_tips (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL,
        focus_area VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        difficulty VARCHAR(20) NOT NULL,
        published_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Insert sample putting tips if table is empty
    const [existingTips] = await db.execute('SELECT COUNT(*) as count FROM putting_tips');
    if (existingTips[0].count === 0) {
      await db.execute(`
        INSERT INTO putting_tips (title, category, focus_area, content, difficulty, published_date) VALUES
        ('Mastering the 5-Foot Putt', 'technique', 'short_putts', 'The key to short putts is to minimize moving parts. Use your shoulders to rock the putter back and through, keeping your wrists firm. Focus on a smooth, pendulum motion and trust your read.', 'beginner', '2024-01-15'),
        ('Reading Green Slopes', 'course_management', 'green_reading', 'Look at the overall slope of the green from behind your ball. Water flows downhill, so imagine where water would run. Pay attention to the grain of the grass and any subtle breaks.', 'intermediate', '2024-01-20'),
        ('Distance Control Fundamentals', 'technique', 'distance_control', 'Practice your putting stroke length to control distance. A longer backswing equals more distance. Keep your tempo consistent and let the length of stroke determine the power.', 'beginner', '2024-01-25'),
        ('Pressure Putting Under Stress', 'mental_game', 'pressure_situations', 'When facing a crucial putt, focus on your routine. Take deep breaths, visualize the ball going in, and commit to your read. Trust your preparation and execute with confidence.', 'advanced', '2024-02-01'),
        ('Lag Putting Strategy', 'technique', 'long_putts', 'For putts over 30 feet, focus on getting the ball close rather than making it. Aim for a 3-foot circle around the hole. This takes pressure off and improves your two-putt percentage.', 'intermediate', '2024-02-05'),
        ('Putter Alignment Basics', 'equipment', 'alignment', 'Ensure your putter face is square to your target line. Use alignment aids on your putter or practice with a straight edge. Proper alignment is crucial for consistent putting.', 'beginner', '2024-02-10'),
        ('Breaking Putt Techniques', 'technique', 'breaking_putts', 'For breaking putts, aim for the apex of the break. Start the ball on the high side and let gravity do the work. Practice reading the speed needed to hold the line.', 'intermediate', '2024-02-15'),
        ('Pre-Shot Putting Routine', 'mental_game', 'routine', 'Develop a consistent pre-shot routine. Read the putt, take practice strokes, visualize the ball path, and execute. Consistency in routine leads to consistency in results.', 'beginner', '2024-02-20')
      `);
    }
    
    await db.execute(`
      CREATE TABLE IF NOT EXISTS trip_plans (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        destination VARCHAR(255) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        budget INT NOT NULL,
        courses JSON,
        accommodation JSON,
        rental_cars JSON,
        restaurants JSON,
        total_estimated_cost INT,
        ai_recommendations JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await db.execute(`
      CREATE TABLE IF NOT EXISTS course_strategies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        course_name VARCHAR(255) NOT NULL,
        generated_date DATE NOT NULL,
        player_analysis JSON,
        hole_strategies JSON,
        weather_adjustments JSON,
        recommended_equipment JSON,
        mental_game_plan JSON,
        player_stats JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS tournaments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        course_name VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        end_date DATE,
        registration_deadline DATE,
        course_website VARCHAR(500),
        format VARCHAR(255) NOT NULL,
        format_type ENUM('individual', 'scramble', 'best_ball', 'betting_game') DEFAULT 'individual',
        team_size INT DEFAULT 1,
        start_time VARCHAR(10),
        price DECIMAL(10,2) NOT NULL,
        price_details VARCHAR(255) DEFAULT 'per person',
        includes_calcutta BOOLEAN DEFAULT FALSE,
        includes_dinner BOOLEAN DEFAULT FALSE,
        dinner_details TEXT,
        max_entries INT DEFAULT 175,
        teams JSON DEFAULT ('[]'),
        created_by VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS tee_times (
        id INT AUTO_INCREMENT PRIMARY KEY,
        course_name VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        time VARCHAR(20) NOT NULL,
        players INT NOT NULL DEFAULT 2,
        price DECIMAL(8,2) NOT NULL,
        course_phone VARCHAR(20),
        booking_url VARCHAR(500),
        availability ENUM('available', 'limited', 'waitlist', 'unavailable') DEFAULT 'available',
        weather_forecast TEXT,
        course_conditions TEXT,
        deal_type VARCHAR(50) DEFAULT 'Regular',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Add role column to users table if it doesn't exist
    try {
      await db.execute('ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT "user"');
    } catch (error) {
      // Column already exists, ignore error
    }
    console.log('Database tables initialized');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
};

app.listen(PORT, async () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  await initDatabase();
  // startScheduledTasks();
});