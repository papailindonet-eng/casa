import { v4 as uuid } from 'uuid';
import { env } from '../config/env.js';
import { findUserByEmail, findUserById, createUser } from '../models/userModel.js';
import { createWallet } from '../services/walletService.js';
import { hashPassword, signToken, verifyPassword } from '../utils/auth.js';
import { logOperation } from '../services/logService.js';

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await findUserByEmail(email);
  if (existing.rowCount) {
    return res.status(409).json({ message: 'Email já cadastrado.' });
  }

  const userId = uuid();
  const passwordHash = await hashPassword(password);
  const user = await createUser({ id: userId, name, email, passwordHash });
  await createWallet(userId, env.initialBalance);
  await logOperation('user.register', userId, { email });

  const token = signToken({ id: userId, role: user.rows[0].role, email });
  return res.status(201).json({ user: user.rows[0], token });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const userRes = await findUserByEmail(email);
  if (!userRes.rowCount) {
    return res.status(401).json({ message: 'Credenciais inválidas.' });
  }

  const user = userRes.rows[0];
  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ message: 'Credenciais inválidas.' });
  }

  await logOperation('user.login', user.id, { email });
  const token = signToken({ id: user.id, role: user.role, email: user.email });
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
};

export const me = async (req, res) => {
  const user = await findUserById(req.user.id);
  return res.json(user.rows[0]);
};
