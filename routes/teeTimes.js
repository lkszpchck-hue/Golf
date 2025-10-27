import express from 'express';
import db from '../database.js';

const router = express.Router();

// Get tee times
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM tee_times ORDER BY date DESC, time ASC'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching tee times:', error);
    res.status(500).json({ error: 'Failed to fetch tee times' });
  }
});

// Create tee time
router.post('/', async (req, res) => {
  try {
    const {
      course_name,
      date,
      time,
      players,
      price,
      course_phone,
      booking_url,
      availability,
      weather_forecast,
      course_conditions,
      deal_type
    } = req.body;

    const [result] = await db.execute(
      `INSERT INTO tee_times
       (course_name, date, time, players, price, course_phone, booking_url,
        availability, weather_forecast, course_conditions, deal_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [course_name, date, time, players, price, course_phone, booking_url,
       availability, weather_forecast, course_conditions, deal_type]
    );

    const [newTeeTime] = await db.execute(
      'SELECT * FROM tee_times WHERE id = ?',
      [result.insertId]
    );

    res.json(newTeeTime[0]);
  } catch (error) {
    console.error('Error creating tee time:', error);
    res.status(500).json({ error: 'Failed to create tee time' });
  }
});

// Delete tee time
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM tee_times WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting tee time:', error);
    res.status(500).json({ error: 'Failed to delete tee time' });
  }
});

export default router;