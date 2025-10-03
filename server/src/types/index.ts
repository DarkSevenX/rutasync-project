export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'supervisor' | 'conductor';
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  user_id: string;
  channel: string;
  content: string;
  created_at: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  role: 'admin' | 'supervisor' | 'conductor';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: Omit<User, 'password_hash'>;
  message?: string;
}

export interface SocketUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
}
