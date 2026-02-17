import { query } from '../config/db.js';

export const createEvent = (event) =>
  query(
    `INSERT INTO events (id, sport, home_team, away_team, status, starts_at)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [event.id, event.sport, event.homeTeam, event.awayTeam, event.status, event.startsAt]
  );

export const updateEventResult = (eventId, status, result) =>
  query('UPDATE events SET status = $2, result = $3 WHERE id = $1 RETURNING *', [eventId, status, result]);

export const listEvents = () =>
  query(`
    SELECT e.*, 
      json_agg(json_build_object('market', o.market, 'value', o.value)) AS odds
    FROM events e
    LEFT JOIN odds o ON o.event_id = e.id
    GROUP BY e.id
    ORDER BY e.created_at DESC
  `);
