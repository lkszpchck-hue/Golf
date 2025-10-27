import express from 'express';
import db from '../database.js';
// import jwt from 'jsonwebtoken';

const router = express.Router();

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  // For demo purposes, allow demo-token
  if (token === 'demo-token') {
    req.user = { email: 'demo@golfmasterpro.com', id: 1 };
    return next();
  }

  // JWT is commented out, so just set demo user
  req.user = { email: 'demo@golfmasterpro.com', id: 1 };
  next();
};

// GET /api/tournaments - List all tournaments
router.get('/', async (req, res) => {
  try {
    const sortBy = req.query.sortBy || 'date';
    const order = sortBy.startsWith('-') ? 'DESC' : 'ASC';
    const column = sortBy.replace('-', '');

    const [rows] = await db.execute(
      `SELECT * FROM tournaments ORDER BY ${column} ${order}`
    );

    // Parse JSON fields
    const tournaments = rows.map(tournament => {
      // Handle teams field - it might already be parsed by MySQL
      let teams = [];
      if (tournament.teams) {
        if (typeof tournament.teams === 'string') {
          teams = JSON.parse(tournament.teams);
        } else if (Array.isArray(tournament.teams)) {
          teams = tournament.teams;
        }
      }

      return {
        ...tournament,
        teams: teams
      };
    });

    res.json(tournaments);
  } catch (error) {
    console.error('Error fetching tournaments:', error);
    res.status(500).json({ error: 'Failed to fetch tournaments' });
  }
});

// GET /api/tournaments/:id - Get single tournament
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM tournaments WHERE id = ?',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Tournament not found' });
    }

    // Handle teams field - it might already be parsed by MySQL
    let teams = [];
    if (rows[0].teams) {
      if (typeof rows[0].teams === 'string') {
        teams = JSON.parse(rows[0].teams);
      } else if (Array.isArray(rows[0].teams)) {
        teams = rows[0].teams;
      }
    }

    const tournament = {
      ...rows[0],
      teams: teams
    };

    res.json(tournament);
  } catch (error) {
    console.error('Error fetching tournament:', error);
    res.status(500).json({ error: 'Failed to fetch tournament' });
  }
});

// POST /api/tournaments - Create new tournament
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      course_name,
      date,
      end_date,
      registration_deadline,
      course_website,
      format,
      format_type = 'individual',
      team_size = 1,
      start_time,
      price,
      price_details = 'per person',
      includes_calcutta = false,
      includes_dinner = false,
      dinner_details,
      max_entries = 175,
      teams: teamsArray = []
    } = req.body;

    // Validate required fields
    if (!name || !course_name || !date || !format || price === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    console.log('Inserting tournament with data:', {
      name, course_name, date, format, price, created_by: req.user.email
    });

    const [result] = await db.execute(
      `INSERT INTO tournaments (
        name, course_name, date, end_date, registration_deadline, course_website,
        format, format_type, team_size, start_time, price, price_details,
        includes_calcutta, includes_dinner, dinner_details, max_entries, teams, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, course_name, date, end_date || null, registration_deadline || null, course_website || null,
        format, format_type, team_size, start_time || null, price, price_details,
        includes_calcutta, includes_dinner, dinner_details || null, max_entries,
        JSON.stringify(teamsArray), req.user.email
      ]
    );

    console.log('Insert successful, result:', result);

    // Fetch the created tournament
    console.log('Fetching created tournament with ID:', result.insertId);
    const [rows] = await db.execute(
      'SELECT * FROM tournaments WHERE id = ?',
      [result.insertId]
    );

    console.log('Fetched row:', rows[0]);
    console.log('Teams field value:', rows[0]?.teams);
    console.log('Teams field type:', typeof rows[0]?.teams);

    // Handle teams field - it might already be parsed by MySQL
    let teams = [];
    if (rows[0].teams) {
      if (typeof rows[0].teams === 'string') {
        teams = JSON.parse(rows[0].teams);
      } else if (Array.isArray(rows[0].teams)) {
        teams = rows[0].teams;
      }
    }

    const tournament = {
      ...rows[0],
      teams: teams
    };

    console.log('Final tournament object:', tournament);
    res.status(201).json(tournament);
  } catch (error) {
    console.error('Error creating tournament:', error);
    res.status(500).json({ error: 'Failed to create tournament' });
  }
});

// PUT /api/tournaments/:id - Update tournament
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    console.log('PUT request for tournament:', req.params.id);
    console.log('Update data:', req.body);

    // First check if user owns this tournament
    const [existing] = await db.execute(
      'SELECT created_by FROM tournaments WHERE id = ?',
      [req.params.id]
    );

    console.log('Existing tournament:', existing);

    if (existing.length === 0) {
      console.log('Tournament not found');
      return res.status(404).json({ error: 'Tournament not found' });
    }

    console.log('Tournament created_by:', existing[0].created_by);
    console.log('User email:', req.user.email);
    console.log('Authorization check:', existing[0].created_by === req.user.email);

    // Allow updates for signup (no ownership check for team updates)
    const isSignupUpdate = req.body.teams && !req.body.name; // If only teams are being updated
    if (!isSignupUpdate && existing[0].created_by !== req.user.email) {
      console.log('Not authorized for full update');
      return res.status(403).json({ error: 'Not authorized to update this tournament' });
    }

    const {
      name,
      course_name,
      date,
      end_date,
      registration_deadline,
      course_website,
      format,
      format_type,
      team_size,
      start_time,
      price,
      price_details,
      includes_calcutta,
      includes_dinner,
      dinner_details,
      max_entries,
      teams
    } = req.body;

    console.log('Updating tournament with teams:', teams);

    // Only update fields that are provided
    const updateFields = [];
    const updateValues = [];

    if (name !== undefined) { updateFields.push('name = ?'); updateValues.push(name); }
    if (course_name !== undefined) { updateFields.push('course_name = ?'); updateValues.push(course_name); }
    if (date !== undefined) { updateFields.push('date = ?'); updateValues.push(date); }
    if (end_date !== undefined) { updateFields.push('end_date = ?'); updateValues.push(end_date); }
    if (registration_deadline !== undefined) { updateFields.push('registration_deadline = ?'); updateValues.push(registration_deadline); }
    if (course_website !== undefined) { updateFields.push('course_website = ?'); updateValues.push(course_website); }
    if (format !== undefined) { updateFields.push('format = ?'); updateValues.push(format); }
    if (format_type !== undefined) { updateFields.push('format_type = ?'); updateValues.push(format_type); }
    if (team_size !== undefined) { updateFields.push('team_size = ?'); updateValues.push(team_size); }
    if (start_time !== undefined) { updateFields.push('start_time = ?'); updateValues.push(start_time); }
    if (price !== undefined) { updateFields.push('price = ?'); updateValues.push(price); }
    if (price_details !== undefined) { updateFields.push('price_details = ?'); updateValues.push(price_details); }
    if (includes_calcutta !== undefined) { updateFields.push('includes_calcutta = ?'); updateValues.push(includes_calcutta); }
    if (includes_dinner !== undefined) { updateFields.push('includes_dinner = ?'); updateValues.push(includes_dinner); }
    if (dinner_details !== undefined) { updateFields.push('dinner_details = ?'); updateValues.push(dinner_details); }
    if (max_entries !== undefined) { updateFields.push('max_entries = ?'); updateValues.push(max_entries); }
    if (teams !== undefined) { updateFields.push('teams = ?'); updateValues.push(JSON.stringify(teams)); }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const sql = `UPDATE tournaments SET ${updateFields.join(', ')} WHERE id = ?`;
    updateValues.push(req.params.id);

    console.log('SQL:', sql);
    console.log('Values:', updateValues);

    await db.execute(sql, updateValues);

    console.log('Update successful, fetching updated tournament...');

    // Fetch updated tournament
    const [rows] = await db.execute(
      'SELECT * FROM tournaments WHERE id = ?',
      [req.params.id]
    );

    console.log('Fetched updated tournament:', rows[0]);

    // Handle teams field - it might already be parsed by MySQL
    let teamsParsed = [];
    if (rows[0].teams) {
      if (typeof rows[0].teams === 'string') {
        teamsParsed = JSON.parse(rows[0].teams);
      } else if (Array.isArray(rows[0].teams)) {
        teamsParsed = rows[0].teams;
      }
    }

    const tournament = {
      ...rows[0],
      teams: teamsParsed
    };

    console.log('Returning updated tournament:', tournament);
    res.json(tournament);
  } catch (error) {
    console.error('Error updating tournament:', error);
    console.error('Error details:', error.message);
    res.status(500).json({ error: 'Failed to update tournament' });
  }
});

// DELETE /api/tournaments/:id - Delete tournament
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    console.log('DELETE request for tournament:', req.params.id);
    console.log('User:', req.user);

    // First check if user owns this tournament
    const [existing] = await db.execute(
      'SELECT created_by FROM tournaments WHERE id = ?',
      [req.params.id]
    );

    console.log('Existing tournament:', existing);

    if (existing.length === 0) {
      console.log('Tournament not found');
      return res.status(404).json({ error: 'Tournament not found' });
    }

    console.log('Tournament created_by:', existing[0].created_by);
    console.log('User email:', req.user.email);
    console.log('Authorization check:', existing[0].created_by === req.user.email);

    if (existing[0].created_by !== req.user.email) {
      console.log('Not authorized');
      return res.status(403).json({ error: 'Not authorized to delete this tournament' });
    }

    console.log('Deleting tournament...');
    await db.execute('DELETE FROM tournaments WHERE id = ?', [req.params.id]);
    console.log('Tournament deleted successfully');
    res.json({ message: 'Tournament deleted successfully' });
  } catch (error) {
    console.error('Error deleting tournament:', error);
    res.status(500).json({ error: 'Failed to delete tournament' });
  }
});

export default router;