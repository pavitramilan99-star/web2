import { getFirebaseAuth } from '../config/firebaseAdmin.js';
import prisma from '../config/db.js';

/** Verify a Firebase ID token and synchronize its account with the local user. */
export const protect = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization || '';
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Not authorized, no valid session' });
    }

    const decoded = await getFirebaseAuth().verifyIdToken(match[1]);
    const firebaseUid = decoded.uid;
    const email = decoded.email?.trim().toLowerCase() || null;
    const phone = decoded.phone_number || null;
    if (!phone) {
      return res.status(400).json({ success: false, message: 'A verified phone number is required' });
    }

    const select = {
      id: true, email: true, phone: true, role: true, isActive: true,
      isEmailVerified: true, isPhoneVerified: true, isProfileComplete: true,
    };

    let user = await prisma.user.findUnique({ where: { firebaseUid }, select });
    if (!user) {
      // Link the Firebase identity to an existing local account with the same verified number.
      const existing = await prisma.user.findUnique({ where: { phone } });

      if (existing) {
        user = await prisma.user.update({
          where: { id: existing.id },
          data: {
            firebaseUid,
            phone,
            isPhoneVerified: true,
            lastLogin: new Date(),
          },
          select,
        });
      } else {
        user = await prisma.user.create({
          data: {
            email,
            firebaseUid,
            phone,
            isEmailVerified: !!decoded.email_verified,
            isPhoneVerified: true,
            lastLogin: new Date(),
          },
          select,
        });
      }
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          lastLogin: new Date(),
          isPhoneVerified: true,
        },
        select,
      });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account has been deactivated' });
    }
    req.user = user;
    next();
  } catch (error) {
    console.error('Firebase auth middleware error:', error);
    return res.status(401).json({ success: false, message: 'Authentication failed' });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') return next();
  return res.status(403).json({ success: false, message: 'Admin access required' });
};
