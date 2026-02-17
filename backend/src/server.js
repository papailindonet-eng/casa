import http from 'http';
import { buildApp } from './app.js';
import { env } from './config/env.js';
import { initSocket } from './sockets/socketServer.js';

const bootstrap = async () => {
  const httpServer = http.createServer();
  const io = initSocket(httpServer);
  const app = buildApp(io);

  httpServer.on('request', app);
  httpServer.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
  });
};

bootstrap();
