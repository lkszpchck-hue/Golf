import db from '../database.js';

const buildGameWithDetails = async (gameId) => {
  try {
    const [gameRows] = await db.execute(`
      SELECT g.*, c.name as course_name
      FROM games g
      LEFT JOIN courses c ON g.course_id = c.id
      WHERE g.id = ?
    `, [gameId]);
    
    if (gameRows.length === 0) return null;
    
    const game = gameRows[0];
    // Map database field to frontend expected field
    game.isPublic = game.is_public;
    
    const [players] = await db.execute('SELECT * FROM game_players WHERE game_id = ?', [gameId]);
    game.players = players.map(p => ({
      id: p.player_id,
      name: p.player_name,
      handicap: p.handicap || 0
    }));
    
    const [scores] = await db.execute('SELECT * FROM scores WHERE game_id = ? ORDER BY hole, player_id', [gameId]);
    
    // Initialize empty bets array (table will be created later)
    game.bets = [];
    
    game.hole_scores = [];
    for (let hole = 1; hole <= 18; hole++) {
      const holeScores = scores.filter(s => s.hole === hole);
      game.hole_scores.push({
        hole,
        par: holeScores[0]?.par || 4,
        yardage: null,
        scores: holeScores.map(s => ({
          player_id: s.player_id,
          strokes: s.strokes || 0,
          dots: {}
        }))
      });
    }
    
    return game;
  } catch (error) {
    console.error('Error in buildGameWithDetails:', error);
    throw error;
  }
};

export const getGames = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT g.*, c.name as course_name
      FROM games g
      LEFT JOIN courses c ON g.course_id = c.id
      WHERE g.creator_id = ?
      ORDER BY g.created_at DESC
    `, [req.userId]);

    for (const game of rows) {
      // Map database field to frontend expected field
      game.isPublic = game.is_public;
      
      const [players] = await db.execute('SELECT * FROM game_players WHERE game_id = ?', [game.id]);
      game.players = players.map(p => ({
        id: p.player_id,
        name: p.player_name,
        handicap: p.handicap || 0
      }));
      game.player_count = players.length;

      const [scores] = await db.execute('SELECT * FROM scores WHERE game_id = ? ORDER BY hole, player_id', [game.id]);
      
      // Bets are handled on frontend only - no backend storage needed
      game.bets = [];
      
      game.hole_scores = [];
      for (let hole = 1; hole <= 18; hole++) {
        const holeScores = scores.filter(s => s.hole === hole);
        game.hole_scores.push({
          hole,
          par: holeScores[0]?.par || 4,
          yardage: null,
          scores: holeScores.map(s => ({
            player_id: s.player_id,
            strokes: s.strokes || 0,
            dots: {}
          }))
        });
      }
    }

    res.json(rows);
  } catch (error) {
    console.error('Error in getGames:', error);
    res.status(500).json({ error: 'Server error', details: error.message });
  }
};

export const getGame = async (req, res) => {
  try {
    const game = await buildGameWithDetails(req.params.gameId);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }
    res.json(game);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const createGame = async (req, res) => {
  try {
    const gameData = req.body;
    
    let courseId = null;
    if (gameData.course_name) {
      const [existingCourses] = await db.execute('SELECT id FROM courses WHERE name = ?', [gameData.course_name]);
      if (existingCourses.length > 0) {
        courseId = existingCourses[0].id;
      } else {
        const [courseResult] = await db.execute('INSERT INTO courses (name) VALUES (?)', [gameData.course_name]);
        courseId = courseResult.insertId;
      }
    }

    const [gameResult] = await db.execute(
      'INSERT INTO games (title, course_id, creator_id, game_type, is_public, tournament_code) VALUES (?, ?, ?, ?, ?, ?)',
      [gameData.title, courseId, req.userId, gameData.game_type || 'stroke', gameData.is_public || false, gameData.tournamentCode || null]
    );

    const gameId = gameResult.insertId;

    if (gameData.players && Array.isArray(gameData.players)) {
      for (const player of gameData.players) {
        await db.execute(
          'INSERT INTO game_players (game_id, player_id, player_name, handicap) VALUES (?, ?, ?, ?)',
          [gameId, player.id, player.name || '', player.handicap || 0]
        );
      }
    }

    if (gameData.hole_scores && Array.isArray(gameData.hole_scores)) {
      for (const hole of gameData.hole_scores) {
        if (hole.scores && Array.isArray(hole.scores)) {
          for (const score of hole.scores) {
            await db.execute(
              'INSERT INTO scores (game_id, player_id, hole, strokes, par) VALUES (?, ?, ?, ?, ?)',
              [gameId, score.player_id, hole.hole, score.strokes || 0, hole.par || 4]
            );
          }
        }
      }
    }

    res.json({ id: gameId, message: 'Game created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateGame = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { hole_scores, isPublic, ...gameData } = req.body;

    if (Object.keys(gameData).length > 0 || isPublic !== undefined) {
      const updateFields = [];
      const updateValues = [];

      if (gameData.title) {
        updateFields.push('title = ?');
        updateValues.push(gameData.title);
      }
      if (isPublic !== undefined) {
        updateFields.push('is_public = ?');
        updateValues.push(isPublic);
      }

      if (updateFields.length > 0) {
        updateValues.push(gameId);
        await db.execute(`UPDATE games SET ${updateFields.join(', ')} WHERE id = ?`, updateValues);
      }
    }

    if (hole_scores && Array.isArray(hole_scores)) {
      for (const hole of hole_scores) {
        if (hole.scores && Array.isArray(hole.scores)) {
          for (const score of hole.scores) {
            await db.execute(
              'INSERT INTO scores (game_id, player_id, hole, strokes, par) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE strokes = VALUES(strokes), par = VALUES(par)',
              [gameId, score.player_id, hole.hole, score.strokes || 0, hole.par || 4]
            );
          }
        }
      }
    }

    const game = await buildGameWithDetails(gameId);
    res.json(game);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteGame = async (req, res) => {
  try {
    const { gameId } = req.params;

    // First check if the game belongs to the authenticated user
    const [gameRows] = await db.execute('SELECT creator_id FROM games WHERE id = ?', [gameId]);
    if (gameRows.length === 0) {
      return res.status(404).json({ error: 'Game not found' });
    }

    const game = gameRows[0];
    if (req.userId && game.creator_id !== req.userId) {
      return res.status(403).json({ error: 'You can only delete your own games' });
    }

    // Delete related data first (cascade delete will handle scores, but bets need manual deletion)
    await db.execute('DELETE FROM bets WHERE game_id = ?', [gameId]);
    await db.execute('DELETE FROM game_players WHERE game_id = ?', [gameId]);
    await db.execute('DELETE FROM scores WHERE game_id = ?', [gameId]);
    await db.execute('DELETE FROM games WHERE id = ?', [gameId]);

    res.json({ message: 'Game deleted successfully' });
  } catch (error) {
    console.error('Error deleting game:', error);
    res.status(500).json({ error: 'Server error' });
  }
};