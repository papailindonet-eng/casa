import { Router } from 'express';
import { body } from 'express-validator';
import { createBet, getEvents, getUserBets, getWallet } from '../controllers/betController.js';
import { authRequired } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';

const router = Router();

router.get('/events', getEvents);
router.get('/wallet', authRequired, getWallet);
router.get('/bets', authRequired, getUserBets);
router.post(
  '/bets',
  authRequired,
  [body('eventId').isUUID(), body('market').isIn(['home', 'draw', 'away']), body('stake').isFloat({ gt: 0 })],
  validate,
  createBet
);

export default router;
