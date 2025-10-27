import express from 'express';
import db from '../database.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Get all trip plans for user
router.get('/', optionalAuth, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM trip_plans WHERE user_id = ? ORDER BY created_at DESC',
      [req.userId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching trip plans:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new trip plan
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { destination, start_date, end_date, budget, courses, accommodation, rental_cars, restaurants, total_estimated_cost, ai_recommendations } = req.body;
    
    const [result] = await db.execute(
      `INSERT INTO trip_plans (user_id, destination, start_date, end_date, budget, courses, accommodation, rental_cars, restaurants, total_estimated_cost, ai_recommendations) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.userId,
        destination,
        start_date,
        end_date,
        budget,
        JSON.stringify(courses || []),
        JSON.stringify(accommodation || {}),
        JSON.stringify(rental_cars || []),
        JSON.stringify(restaurants || []),
        total_estimated_cost || null,
        JSON.stringify(ai_recommendations || [])
      ]
    );
    
    const [newTrip] = await db.execute(
      'SELECT * FROM trip_plans WHERE id = ?',
      [result.insertId]
    );
    
    res.json(newTrip[0]);
  } catch (error) {
    console.error('Error creating trip plan:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete trip plan
router.delete('/:id', optionalAuth, async (req, res) => {
  try {
    await db.execute(
      'DELETE FROM trip_plans WHERE id = ? AND user_id = ?',
      [req.params.id, req.userId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting trip plan:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;