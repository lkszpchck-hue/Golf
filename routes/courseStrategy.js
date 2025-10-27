import express from 'express';
import db from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all strategies for user
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM course_strategies ORDER BY generated_date DESC'
    );
    
    console.log('Found strategies in DB:', rows.length);
    
    // Parse JSON fields for each strategy
    const strategies = rows.map(strategy => {
      console.log('Processing strategy:', strategy.id, strategy.course_name);
      console.log('Raw hole_strategies:', strategy.hole_strategies);
      
      try {
        // MySQL automatically parses JSON columns, so we just need to handle null/invalid cases
        const parsed = {
          ...strategy,
          player_analysis: strategy.player_analysis || null,
          hole_strategies: Array.isArray(strategy.hole_strategies) ? strategy.hole_strategies : [],
          weather_adjustments: strategy.weather_adjustments || null,
          recommended_equipment: strategy.recommended_equipment || null,
          mental_game_plan: strategy.mental_game_plan || null,
          player_stats: strategy.player_stats || null
        };
        
        console.log('Parsed hole_strategies:', parsed.hole_strategies?.length || 0, 'holes');
        return parsed;
      } catch (parseError) {
        console.error('Error parsing strategy JSON:', parseError);
        return {
          ...strategy,
          player_analysis: null,
          hole_strategies: [],
          weather_adjustments: null,
          recommended_equipment: null,
          mental_game_plan: null,
          player_stats: null
        };
      }
    });
    
    res.json(strategies);
  } catch (error) {
    console.error('Error fetching strategies:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new strategy
router.post('/', async (req, res) => {
  try {
    const {
      course_name,
      player_analysis,
      hole_strategies,
      weather_adjustments,
      recommended_equipment,
      mental_game_plan,
      player_stats
    } = req.body;

    console.log('=== SAVING TO DATABASE ===');
    console.log('course_name:', course_name);
    console.log('hole_strategies count:', hole_strategies?.length || 0);
    console.log('hole_strategies sample:', hole_strategies?.[0]);
    
    // Ensure we stringify objects properly
    const stringifyField = (field) => {
      if (field === null || field === undefined) return null;
      if (typeof field === 'string') return field;
      return JSON.stringify(field);
    };
    
    const [result] = await db.execute(`
      INSERT INTO course_strategies (
        user_id, course_name, generated_date, player_analysis, 
        hole_strategies, weather_adjustments, recommended_equipment, 
        mental_game_plan, player_stats
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      1,
      course_name,
      new Date().toISOString().split('T')[0],
      stringifyField(player_analysis),
      stringifyField(hole_strategies),
      stringifyField(weather_adjustments),
      stringifyField(recommended_equipment),
      stringifyField(mental_game_plan),
      stringifyField(player_stats)
    ]);

    console.log('Strategy saved with ID:', result.insertId);
    
    // Return the original data objects (not the DB strings)
    const strategy = {
      id: result.insertId,
      course_name,
      generated_date: new Date().toISOString().split('T')[0],
      player_analysis,
      hole_strategies,
      weather_adjustments,
      recommended_equipment,
      mental_game_plan,
      player_stats
    };
    
    res.json(strategy);
  } catch (error) {
    console.error('Error creating strategy:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get specific strategy
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM course_strategies WHERE id = ?',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Strategy not found' });
    }

    const strategy = rows[0];

    // MySQL automatically parses JSON columns
    strategy.player_analysis = strategy.player_analysis || null;
    strategy.hole_strategies = Array.isArray(strategy.hole_strategies) ? strategy.hole_strategies : [];
    strategy.weather_adjustments = strategy.weather_adjustments || null;
    strategy.recommended_equipment = strategy.recommended_equipment || null;
    strategy.mental_game_plan = strategy.mental_game_plan || null;
    strategy.player_stats = strategy.player_stats || null;

    res.json(strategy);
  } catch (error) {
    console.error('Error fetching strategy:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete strategy
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.execute(
      'DELETE FROM course_strategies WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Strategy not found' });
    }

    res.json({ message: 'Strategy deleted successfully' });
  } catch (error) {
    console.error('Error deleting strategy:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;