import { v4 as uuid } from 'uuid';
import { query } from '../config/db.js';

export const createWallet = (userId, balance) =>
  query('INSERT INTO wallet (id, user_id, balance) VALUES ($1,$2,$3)', [uuid(), userId, balance]);

export const getWalletByUserId = (userId) =>
  query('SELECT * FROM wallet WHERE user_id = $1', [userId]);

export const updateBalance = async (client, userId, nextBalance) => {
  await client.query(
    'UPDATE wallet SET balance = $2, updated_at = NOW() WHERE user_id = $1',
    [userId, nextBalance]
  );
};

export const addTransaction = (client, { userId, betId, type, amount, description }) =>
  client.query(
    `INSERT INTO transactions (id, user_id, bet_id, type, amount, description)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [uuid(), userId, betId, type, amount, description]
  );
