import express from 'express';
import db from '../database.js';

const router = express.Router();

// Get all putting tips, sorted by newest first
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM putting_tips ORDER BY published_date DESC'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching putting tips:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get putting tip by ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM putting_tips WHERE id = ?',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Putting tip not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching putting tip:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new putting tip
router.post('/', async (req, res) => {
  try {
    const { title, category, focus_area, content, difficulty, published_date } = req.body;

    if (!title || !category || !focus_area || !content || !difficulty || !published_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const [result] = await db.execute(
      'INSERT INTO putting_tips (title, category, focus_area, content, difficulty, published_date) VALUES (?, ?, ?, ?, ?, ?)',
      [title, category, focus_area, content, difficulty, published_date]
    );

    const [newTip] = await db.execute(
      'SELECT * FROM putting_tips WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(newTip[0]);
  } catch (error) {
    console.error('Error creating putting tip:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;