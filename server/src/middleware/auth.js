import { createHash } from 'node:crypto';
import prisma from '../config/db.js';

const userSelect = {
  id: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  isEmailVerified: true,
  isPhoneVerified: true,
  isProfileComplete: true,
};

/** Validate the opaque bearer token against its revocable database session. */
export const protect = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization || '';
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Not authorized, no valid session' });
    }

    const tokenHash = createHash('sha256').update(match[1]).digest('hex');
    const session = await prisma.authSession.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        expiresAt: true,
        revokedAt: true,
        user: { select: userSelect },
      },
    });

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      return res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' });
    }
    if (!session.user?.isActive) {
      return res.status(403).json({ success: false, message: 'Account has been deactivated' });
    }

    req.user = session.user;
    req.authSessionId = session.id;
    next();
  } catch (error) {
    console.error('Session authentication failed:', error.message);
    return res.status(401).json({ success: false, message: 'Authentication failed' });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') return next();
  return res.status(403).json({ success: false, message: 'Admin access required' });
};
