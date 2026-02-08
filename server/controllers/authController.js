import jwt from 'jsonwebtoken';
import * as userRepo from '../repositories/userRepository.js';
import { safeLog } from '../utils/safeLog.js';

const JWT_SECRET = process.env.JWT_SECRET || 'sentinel-recycle-secret-change-in-production';
const JWT_EXPIRES = '7d';

const createToken = (userId) =>
  jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

export const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: 'Email, password y nombre son requeridos' });
    }

    const exists = await userRepo.findByEmail(email);
    if (exists) {
      return res.status(400).json({ success: false, message: 'El email ya está registrado' });
    }

    const user = await userRepo.create(email, password, name);
    const token = createToken(user.id);

    await safeLog({
      level: 'INFO',
      action: 'user_registered',
      user_id: String(user.id),
      metadata: { email: user.email },
    });

    res.status(201).json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, name: user.name },
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email y password requeridos' });
    }

    const user = await userRepo.findByEmail(email);
    if (!user || !(await userRepo.comparePassword(password, user.password))) {
      await safeLog({
        level: 'WARN',
        action: 'login_failed',
        user_id: 'anonymous',
        metadata: { email },
      });
      return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
    }

    const token = createToken(user.id);

    await safeLog({
      level: 'INFO',
      action: 'login_success',
      user_id: String(user.id),
      metadata: { email: user.email },
    });

    res.json({
      success: true,
      data: {
        user: { id: user.id, email: user.email, name: user.name },
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const me = async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};
