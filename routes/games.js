import express from 'express';
import { getGames, getGame, createGame, updateGame, deleteGame } from '../controllers/gameController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, getGames);
router.get('/:gameId', getGame);
router.post('/', optionalAuth, createGame);
router.put('/:gameId', optionalAuth, updateGame);
router.delete('/:gameId', optionalAuth, deleteGame);

export default router;