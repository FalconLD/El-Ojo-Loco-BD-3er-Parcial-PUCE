import jwt from 'jsonwebtoken';
import * as userRepo from '../repositories/userRepository.js';

const JWT_SECRET = process.env.JWT_SECRET || 'sentinel-recycle-secret-change-in-production';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Token requerido' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await userRepo.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Usuario no encontrado' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token inválido' });
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) return next();

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await userRepo.findById(decoded.userId);
    if (user) req.user = user;
    next();
  } catch {
    next();
  }
};
