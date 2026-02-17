import { v4 as uuid } from 'uuid';
import { query } from '../config/db.js';

export const logOperation = async (action, userId = null, meta = {}) => {
  await query(
    'INSERT INTO operation_logs (id, user_id, action, meta) VALUES ($1,$2,$3,$4)',
    [uuid(), userId, action, meta]
  );
};
