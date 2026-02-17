import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  jwtExpires: process.env.JWT_EXPIRES || '7d',
  initialBalance: Number(process.env.INITIAL_BALANCE || 1000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
