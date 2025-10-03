export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'supervisor' | 'conductor';
}

export interface Message {
  id: string;
  content: string;
  channel: string;
  created_at: string;
  user: User;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: User;
  message?: string;
}
