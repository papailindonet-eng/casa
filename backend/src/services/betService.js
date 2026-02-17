import { v4 as uuid } from 'uuid';
import { pool, query } from '../config/db.js';
import { addTransaction, updateBalance } from './walletService.js';

export const placeBet = async ({ userId, eventId, market, stake }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const walletResult = await client.query('SELECT balance FROM wallet WHERE user_id = $1 FOR UPDATE', [userId]);
    const currentBalance = Number(walletResult.rows[0]?.balance || 0);
    const amount = Number(stake);

    if (amount <= 0 || currentBalance < amount) {
      throw new Error('Saldo insuficiente para apostar.');
    }

    const oddResult = await client.query(
      'SELECT value FROM odds WHERE event_id = $1 AND market = $2',
      [eventId, market]
    );

    if (!oddResult.rowCount) {
      throw new Error('Odd não encontrada para este mercado.');
    }

    const odd = Number(oddResult.rows[0].value);
    const potentialWin = Number((amount * odd).toFixed(2));
    const betId = uuid();

    await client.query(
      `INSERT INTO bets (id, user_id, event_id, market, stake, odd, potential_win)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [betId, userId, eventId, market, amount, odd, potentialWin]
    );

    await updateBalance(client, userId, currentBalance - amount);
    await addTransaction(client, {
      userId,
      betId,
      type: 'bet',
      amount: -amount,
      description: `Aposta no mercado ${market}`,
    });

    await client.query('COMMIT');
    return { betId, odd, potentialWin, newBalance: currentBalance - amount };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const settleBetsByEvent = async (eventId, resultMarket) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const betsRes = await client.query(
      "SELECT * FROM bets WHERE event_id = $1 AND status = 'active' FOR UPDATE",
      [eventId]
    );

    const settled = [];

    for (const bet of betsRes.rows) {
      const isWinner = bet.market === resultMarket;
      if (isWinner) {
        const walletRes = await client.query(
          'SELECT balance FROM wallet WHERE user_id = $1 FOR UPDATE',
          [bet.user_id]
        );
        const currentBalance = Number(walletRes.rows[0].balance);
        const payout = Number(bet.potential_win);

        await updateBalance(client, bet.user_id, currentBalance + payout);
        await addTransaction(client, {
          userId: bet.user_id,
          betId: bet.id,
          type: 'win',
          amount: payout,
          description: 'Aposta vencedora',
        });

        await client.query(
          "UPDATE bets SET status = 'won', payout = $2, settled_at = NOW() WHERE id = $1",
          [bet.id, payout]
        );
        settled.push({ userId: bet.user_id, status: 'won', payout });
      } else {
        await client.query(
          "UPDATE bets SET status = 'lost', settled_at = NOW() WHERE id = $1",
          [bet.id]
        );
        settled.push({ userId: bet.user_id, status: 'lost', payout: 0 });
      }
    }

    await client.query('COMMIT');
    return settled;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const listUserBets = (userId) =>
  query(
    `SELECT b.*, e.home_team, e.away_team, e.status AS event_status, e.result
     FROM bets b
     JOIN events e ON e.id = b.event_id
     WHERE b.user_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );
