import { Socket } from 'socket.io';
import { verifyToken } from '../utils/auth';

export const socketAuthMiddleware = (socket: Socket, next: (err?: Error) => void) => {
  const token = socket.handshake.auth.token;

  if (!token) {
    return next(new Error('Token no proporcionado'));
  }

  const user = verifyToken(token);

  if (!user) {
    return next(new Error('Token inválido'));
  }

  socket.data.user = user;
  next();
};
