import { query } from '../config/db.js';

export const createUser = (user) =>
  query(
    `INSERT INTO users (id, name, email, password_hash, role)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING id, name, email, role, created_at`,
    [user.id, user.name, user.email, user.passwordHash, user.role || 'user']
  );

export const findUserByEmail = (email) =>
  query('SELECT * FROM users WHERE email = $1', [email]);

export const findUserById = (id) =>
  query('SELECT id, name, email, role, created_at FROM users WHERE id = $1', [id]);
