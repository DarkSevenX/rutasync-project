import express from 'express';
import { supabase } from '../config/database';
import { hashPassword, comparePassword, generateToken } from '../utils/auth';
import { RegisterRequest, LoginRequest, AuthResponse } from '../types';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, full_name, role }: RegisterRequest = req.body;

    if (!email || !password || !full_name || !role) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son requeridos',
      } as AuthResponse);
    }

    if (!['admin', 'supervisor', 'conductor'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Rol inválido',
      } as AuthResponse);
    }

    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'El email ya está registrado',
      } as AuthResponse);
    }

    const password_hash = await hashPassword(password);

    const { data: newUser, error } = await supabase
      .from('users')
      .insert([{ email, password_hash, full_name, role }])
      .select('id, email, full_name, role, created_at, updated_at')
      .single();

    if (error || !newUser) {
      throw error;
    }

    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      full_name: newUser.full_name,
      role: newUser.role,
    });

    res.status(201).json({
      success: true,
      token,
      user: newUser,
    } as AuthResponse);
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar usuario',
    } as AuthResponse);
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password }: LoginRequest = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son requeridos',
      } as AuthResponse);
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
      } as AuthResponse);
    }

    const isValidPassword = await comparePassword(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
      } as AuthResponse);
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    });

    const { password_hash, ...userWithoutPassword } = user;

    res.json({
      success: true,
      token,
      user: userWithoutPassword,
    } as AuthResponse);
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión',
    } as AuthResponse);
  }
});

export default router;
