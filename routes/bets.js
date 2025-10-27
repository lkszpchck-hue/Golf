import express from 'express';
import { createBet, deleteBet } from '../controllers/betController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/games/:gameId/bets', optionalAuth, createBet);
router.delete('/bets/:betId', optionalAuth, deleteBet);

export default router;