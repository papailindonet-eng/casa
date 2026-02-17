import { v4 as uuid } from 'uuid';
import { query } from '../config/db.js';
import { createEvent, updateEventResult } from '../models/eventModel.js';
import { settleBetsByEvent } from '../services/betService.js';
import { logOperation } from '../services/logService.js';

export const createSportsEvent = async (req, res) => {
  const { sport, homeTeam, awayTeam, startsAt, odds } = req.body;

  const event = await createEvent({
    id: uuid(),
    sport,
    homeTeam,
    awayTeam,
    status: 'pending',
    startsAt,
  });

  for (const item of odds) {
    await query(
      'INSERT INTO odds (id, event_id, market, value) VALUES ($1,$2,$3,$4)',
      [uuid(), event.rows[0].id, item.market, item.value]
    );
  }

  await logOperation('admin.event.create', req.user.id, { eventId: event.rows[0].id });
  req.io.emit('event:updated');
  return res.status(201).json(event.rows[0]);
};

export const updateOdds = async (req, res) => {
  const { eventId, market, value } = req.body;
  await query('UPDATE odds SET value = $3 WHERE event_id = $1 AND market = $2', [eventId, market, value]);
  await logOperation('admin.odds.update', req.user.id, { eventId, market, value });
  req.io.emit('odds:update', { eventId, market, value });
  return res.json({ success: true });
};

export const settleEvent = async (req, res) => {
  const { eventId, result } = req.body;
  const updated = await updateEventResult(eventId, 'closed', result);
  const settlement = await settleBetsByEvent(eventId, result);

  settlement.forEach((item) => {
    req.io.to(item.userId).emit('bet:settled', item);
    if (item.status === 'won') {
      req.io.to(item.userId).emit('wallet:refresh');
    }
  });

  await logOperation('admin.event.settle', req.user.id, { eventId, result });
  req.io.emit('event:updated');
  return res.json({ event: updated.rows[0], settlementCount: settlement.length });
};

export const dashboardStats = async (_req, res) => {
  const [users, bets, volume, house] = await Promise.all([
    query('SELECT COUNT(*)::int as count FROM users'),
    query('SELECT COUNT(*)::int as count FROM bets'),
    query("SELECT COALESCE(SUM(stake),0)::numeric as volume FROM bets"),
    query("SELECT COALESCE(SUM(stake - payout),0)::numeric as profit FROM bets WHERE status IN ('won','lost')"),
  ]);

  return res.json({
    users: users.rows[0].count,
    bets: bets.rows[0].count,
    volume: volume.rows[0].volume,
    houseProfit: house.rows[0].profit,
  });
};
