import express from 'express';
import db from '../database.js';

const router = express.Router();

// Get all scorecards
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT * FROM scorecards 
      ORDER BY date_played DESC 
      LIMIT 50
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching scorecards:', error);
    res.status(500).json({ error: 'Failed to fetch scorecards' });
  }
});

// Create new scorecard
router.post('/', async (req, res) => {
  try {
    const scorecard = req.body;
    const [result] = await db.execute(`
      INSERT INTO scorecards (
        course_name, date_played, total_score, par, handicap,
        holes, weather, notes, three_putts, up_and_downs_made,
        up_and_downs_attempts, sand_saves_made, sand_saves_attempts
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      scorecard.course_name || null,
      scorecard.date_played || null,
      scorecard.total_score || null,
      scorecard.par || null,
      scorecard.handicap || null,
      scorecard.holes ? JSON.stringify(scorecard.holes) : null,
      scorecard.weather || null,
      scorecard.notes || null,
      scorecard.three_putts || null,
      scorecard.up_and_downs_made || null,
      scorecard.up_and_downs_attempts || null,
      scorecard.sand_saves_made || null,
      scorecard.sand_saves_attempts || null
    ]);
    
    res.json({ id: result.insertId, ...scorecard });
  } catch (error) {
    console.error('Error creating scorecard:', error);
    res.status(500).json({ error: 'Failed to create scorecard' });
  }
});

// Delete scorecard
router.delete('/:id', async (req, res) => {
  try {
    await db.execute('DELETE FROM scorecards WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting scorecard:', error);
    res.status(500).json({ error: 'Failed to delete scorecard' });
  }
});

export default router;