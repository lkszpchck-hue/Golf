import db from '../database.js';

export const createBet = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { name, type, amount, player_ids, settings } = req.body;
    
    const [result] = await db.execute(
      'INSERT INTO bets (game_id, name, type, amount, player_ids, settings) VALUES (?, ?, ?, ?, ?, ?)',
      [gameId, name, type, amount || 0, JSON.stringify(player_ids), JSON.stringify(settings || {})]
    );
    
    res.json({ id: result.insertId, message: 'Bet created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteBet = async (req, res) => {
  try {
    const { betId } = req.params;
    
    await db.execute('DELETE FROM bets WHERE id = ?', [betId]);
    
    res.json({ message: 'Bet deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};