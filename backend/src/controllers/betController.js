import { listEvents } from '../models/eventModel.js';
import { listUserBets, placeBet } from '../services/betService.js';
import { getWalletByUserId } from '../services/walletService.js';
import { logOperation } from '../services/logService.js';

export const getEvents = async (_req, res) => {
  const events = await listEvents();
  return res.json(events.rows);
};

export const getWallet = async (req, res) => {
  const wallet = await getWalletByUserId(req.user.id);
  return res.json(wallet.rows[0]);
};

export const createBet = async (req, res) => {
  try {
    const bet = await placeBet({ userId: req.user.id, ...req.body });
    req.io.to(req.user.id).emit('wallet:update', { balance: bet.newBalance });
    req.io.to(req.user.id).emit('bet:created', bet);
    await logOperation('bet.place', req.user.id, req.body);
    return res.status(201).json(bet);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const getUserBets = async (req, res) => {
  const bets = await listUserBets(req.user.id);
  return res.json(bets.rows);
};
