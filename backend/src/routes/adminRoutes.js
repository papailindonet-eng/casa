import { Router } from 'express';
import { body } from 'express-validator';
import { createSportsEvent, dashboardStats, settleEvent, updateOdds } from '../controllers/adminController.js';
import { adminRequired, authRequired } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';

const router = Router();

router.use(authRequired, adminRequired);
router.get('/stats', dashboardStats);
router.post(
  '/events',
  [
    body('sport').notEmpty(),
    body('homeTeam').notEmpty(),
    body('awayTeam').notEmpty(),
    body('odds').isArray({ min: 3 }),
  ],
  validate,
  createSportsEvent
);
router.patch('/odds', [body('eventId').isUUID(), body('market').notEmpty(), body('value').isFloat({ gt: 1 })], validate, updateOdds);
router.post('/settle', [body('eventId').isUUID(), body('result').isIn(['home', 'draw', 'away'])], validate, settleEvent);

export default router;
