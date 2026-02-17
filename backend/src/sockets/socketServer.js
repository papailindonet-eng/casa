import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { verifyToken } from '../utils/auth.js';

export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: env.clientUrl },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next();
      const user = verifyToken(token);
      socket.user = user;
      return next();
    } catch {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    if (socket.user?.id) {
      socket.join(socket.user.id);
    }
  });

  return io;
};
