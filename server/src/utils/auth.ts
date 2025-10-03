import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { SocketUser } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'fleet-management-secret-key';

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 10);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const generateToken = (user: SocketUser): string => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

export const verifyToken = (token: string): SocketUser | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as SocketUser;
    return decoded;
  } catch (error) {
    return null;
  }
};
