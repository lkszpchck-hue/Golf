import express from 'express';
import db from '../database.js';

const router = express.Router();

// Get user clubs
router.get('/', async (req, res) => {
  try {
    const { user_email } = req.query;
    const [rows] = await db.execute(
      'SELECT uc.*, u.email FROM user_clubs uc JOIN users u ON uc.user_id = u.id WHERE u.email = ? ORDER BY uc.distance_yards DESC',
      [user_email]
    );
    // Map database fields to frontend expected fields
    const mappedRows = rows.map(row => ({
      id: row.id,
      name: row.club_name,
      distance: row.distance_yards,
      club_type: row.club_type.charAt(0).toUpperCase() + row.club_type.slice(1), // Capitalize first letter
      loft: row.loft
    }));
    res.json(mappedRows);
  } catch (error) {
    console.error('Error fetching user clubs:', error);
    res.status(500).json({ error: 'Failed to fetch user clubs' });
  }
});

// Add new club
router.post('/', async (req, res) => {
  try {
    const { user_email, name, distance, club_type = 'iron' } = req.body;
    
    // Get user_id from email
    const [users] = await db.execute('SELECT id FROM users WHERE email = ?', [user_email]);
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const user_id = users[0].id;
    
    const [result] = await db.execute(
      'INSERT INTO user_clubs (user_id, club_name, club_type, distance_yards) VALUES (?, ?, ?, ?)',
      [user_id, name, club_type, distance]
    );
    
    const [newClub] = await db.execute(
      'SELECT * FROM user_clubs WHERE id = ?',
      [result.insertId]
    );
    
    // Map database fields to frontend expected fields
    const mappedClub = {
      id: newClub[0].id,
      name: newClub[0].club_name,
      distance: newClub[0].distance_yards,
      club_type: newClub[0].club_type.charAt(0).toUpperCase() + newClub[0].club_type.slice(1), // Capitalize first letter
      loft: newClub[0].loft
    };
    
    res.json(mappedClub);
  } catch (error) {
    console.error('Error adding club:', error);
    res.status(500).json({ error: 'Failed to add club' });
  }
});

// Update club
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, distance, club_type } = req.body;

    console.log('Updating club:', id, { name, distance, club_type });

    await db.execute(
      'UPDATE user_clubs SET club_name = ?, club_type = ?, distance_yards = ? WHERE id = ?',
      [name, club_type, distance, id]
    );

    const [updatedClub] = await db.execute(
      'SELECT * FROM user_clubs WHERE id = ?',
      [id]
    );

    console.log('Updated club in DB:', updatedClub[0]);

    // Map database fields to frontend expected fields
    const mappedClub = {
      id: updatedClub[0].id,
      name: updatedClub[0].club_name,
      distance: updatedClub[0].distance_yards,
      club_type: updatedClub[0].club_type.charAt(0).toUpperCase() + updatedClub[0].club_type.slice(1), // Capitalize first letter
      loft: updatedClub[0].loft
    };

    console.log('Returning mapped club:', mappedClub);
    res.json(mappedClub);
  } catch (error) {
    console.error('Error updating club:', error);
    res.status(500).json({ error: 'Failed to update club' });
  }
});

// Delete club
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM user_clubs WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting club:', error);
    res.status(500).json({ error: 'Failed to delete club' });
  }
});

export default router;