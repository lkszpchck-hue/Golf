import express from 'express';
import db from '../database.js';

const router = express.Router();

// Get all video analyses for a user
router.get('/', async (req, res) => {
  try {
    const { user_email } = req.query;
    const [rows] = await db.execute(
      'SELECT * FROM video_analyses WHERE user_email = ? ORDER BY analysis_date DESC LIMIT 10',
      [user_email]
    );
    // Parse JSON strings back to objects
    const parsedRows = rows.map(row => ({
      ...row,
      ai_analysis: typeof row.ai_analysis === 'string' ? JSON.parse(row.ai_analysis) : row.ai_analysis
    }));
    res.json(parsedRows);
  } catch (error) {
    console.error('Error fetching video analyses:', error);
    res.status(500).json({ error: 'Failed to fetch video analyses' });
  }
});

// Create new video analysis
router.post('/', async (req, res) => {
  try {
    const { user_email, video_url, analysis_type, ai_analysis, analysis_date } = req.body;
    
    const [result] = await db.execute(
      'INSERT INTO video_analyses (user_email, video_url, analysis_type, ai_analysis, analysis_date) VALUES (?, ?, ?, ?, ?)',
      [user_email, video_url, analysis_type, JSON.stringify(ai_analysis), analysis_date]
    );
    
    const [newAnalysis] = await db.execute(
      'SELECT * FROM video_analyses WHERE id = ?',
      [result.insertId]
    );
    
    res.json(newAnalysis[0]);
  } catch (error) {
    console.error('Error creating video analysis:', error);
    res.status(500).json({ error: 'Failed to create video analysis' });
  }
});

// Delete video analysis
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM video_analyses WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting video analysis:', error);
    res.status(500).json({ error: 'Failed to delete video analysis' });
  }
});

export default router;