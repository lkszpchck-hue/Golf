import express from 'express';
import db from '../database.js';

const router = express.Router();

// Get practice sessions for a user
router.get('/', async (req, res) => {
  try {
    const { user_email } = req.query;
    const [rows] = await db.execute(
      'SELECT * FROM practice_sessions WHERE user_email = ? ORDER BY session_date DESC LIMIT 20',
      [user_email]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching practice sessions:', error);
    res.status(500).json({ error: 'Failed to fetch practice sessions' });
  }
});

// Create new practice session
router.post('/', async (req, res) => {
  try {
    const { user_email, session_type, duration, drills_completed, notes, session_date } = req.body;
    
    const [result] = await db.execute(
      'INSERT INTO practice_sessions (user_email, session_type, duration, drills_completed, notes, session_date) VALUES (?, ?, ?, ?, ?, ?)',
      [user_email, session_type, duration, JSON.stringify(drills_completed), notes, session_date]
    );
    
    const [newSession] = await db.execute(
      'SELECT * FROM practice_sessions WHERE id = ?',
      [result.insertId]
    );
    
    res.json(newSession[0]);
  } catch (error) {
    console.error('Error creating practice session:', error);
    res.status(500).json({ error: 'Failed to create practice session' });
  }
});

export default router;