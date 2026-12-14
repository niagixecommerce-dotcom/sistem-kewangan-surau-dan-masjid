import jwt from 'jsonwebtoken';
import { db } from '../db.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'masjid-kewangan-dev-secret-change-in-production-2026';

export function signToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      organizationId: user.organization_id,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '14d' }
  );
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Sesi tidak sah. Sila log masuk semula.' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db.prepare(`
      SELECT id, organization_id, name, email, role, is_active
      FROM users WHERE id = ?
    `).get(payload.userId);

    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Akaun tidak aktif atau tidak dijumpai.' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Sesi tamat tempoh. Sila log masuk semula.' });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Anda tiada kebenaran untuk tindakan ini.' });
    }
    next();
  };
}
