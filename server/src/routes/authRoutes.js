import {
  createHash,
  randomBytes,
  randomUUID,
} from 'node:crypto';
import { Router } from 'express';
import prisma from '../config/db.js';
import { resolveProfilePhotoUrls } from '../services/profilePhotoStorage.js';
import { protect } from '../middleware/auth.js';
import { otpSendLimiter, otpVerifyLimiter } from '../middleware/rateLimiter.js';
import { sendLoginOtp, verifyLoginOtp } from '../services/twoFactor.js';

const router = Router();
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_WAIT_MS = 60 * 1000;
const OTP_HOURLY_LIMIT = 5;
const OTP_MAX_ATTEMPTS = 5;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const publicUserSelect = {
  id: true,
  email: true,
  phone: true,
  role: true,
  isEmailVerified: true,
  isPhoneVerified: true,
  isProfileComplete: true,
  isActive: true,
  lastLogin: true,
  createdAt: true,
};

const authError = (status, code, message) => Object.assign(new Error(message), { status, code });
const isPurpose = (purpose) => purpose === 'login' || purpose === 'register';

function sendError(res, error) {
  if (error.status) {
    return res.status(error.status).json({
      success: false,
      code: error.code,
      message: error.message,
    });
  }
  console.error('Authentication request failed:', error.code || error.message);
  return res.status(500).json({ success: false, code: 'AUTH_FAILED', message: 'Authentication failed. Please try again.' });
}

router.post('/otp/send', otpSendLimiter, async (req, res) => {
  const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
  const purpose = req.body.purpose;
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    return res.status(400).json({ success: false, code: 'OTP_PHONE_INVALID', message: 'Enter a valid phone number with country code.' });
  }
  if (!isPurpose(purpose)) {
    return res.status(400).json({ success: false, code: 'OTP_PURPOSE_INVALID', message: 'Choose login or registration.' });
  }
  if (!process.env.TWOFACTOR_API_KEY?.trim()) {
    return res.status(503).json({ success: false, code: 'TWOFACTOR_NOT_CONFIGURED', message: 'SMS verification is not configured on the server.' });
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { phone },
      select: { id: true, isActive: true },
    });
    if (purpose === 'register' && existingUser) {
      return res.status(409).json({ success: false, code: 'PHONE_ALREADY_REGISTERED', message: 'An account already uses this phone number. Sign in instead.' });
    }
    if (purpose === 'login' && !existingUser) {
      return res.status(404).json({ success: false, code: 'PHONE_NOT_REGISTERED', message: 'No account uses this phone number. Create an account first.' });
    }
    if (existingUser && !existingUser.isActive) {
      return res.status(403).json({ success: false, code: 'ACCOUNT_DISABLED', message: 'This account has been deactivated.' });
    }

    const now = new Date();
    const recentChallenge = await prisma.otpChallenge.findFirst({
      where: { phone, createdAt: { gte: new Date(now.getTime() - OTP_RESEND_WAIT_MS) } },
      select: { id: true },
    });
    if (recentChallenge) {
      return res.status(429).json({ success: false, code: 'OTP_RESEND_WAIT', message: 'Wait a minute before requesting another code.' });
    }

    const hourlyCount = await prisma.otpChallenge.count({
      where: { phone, createdAt: { gte: new Date(now.getTime() - 60 * 60 * 1000) } },
    });
    if (hourlyCount >= OTP_HOURLY_LIMIT) {
      return res.status(429).json({ success: false, code: 'OTP_RATE_LIMIT', message: 'Too many codes were requested. Try again later.' });
    }

    // Expired challenges are no longer useful; keep the table bounded without a separate job.
    await prisma.otpChallenge.deleteMany({
      where: { expiresAt: { lt: new Date(now.getTime() - 24 * 60 * 60 * 1000) } },
    });

    const challengeId = randomUUID();
    const expiresAt = new Date(now.getTime() + OTP_TTL_MS);
    await prisma.otpChallenge.create({
      data: {
        id: challengeId,
        phone,
        purpose,
        // Older Supabase schemas require this legacy column. It is not used to
        // verify the code; 2Factor owns verification through providerSessionId.
        otpHash: createHash('sha256').update(`2factor:${challengeId}`).digest('hex'),
        expiresAt,
      },
    });

    try {
      const providerSessionId = await sendLoginOtp({ phone });
      await prisma.otpChallenge.update({
        where: { id: challengeId },
        data: { providerSessionId },
      });
    } catch (error) {
      await prisma.otpChallenge.updateMany({
        where: { id: challengeId, consumedAt: null },
        data: { consumedAt: new Date() },
      });
      if (error.code === 'TWOFACTOR_NOT_CONFIGURED') {
        return res.status(503).json({ success: false, code: error.code, message: 'SMS verification is not configured on the server.' });
      }
      console.error('2Factor OTP send failed:', {
        code: error.code || 'UNKNOWN',
        httpStatus: error.providerHttpStatus ?? null,
        providerDetail: error.providerDetail ?? null,
      });
      return res.status(502).json({ success: false, code: 'TWOFACTOR_SEND_FAILED', message: 'The SMS could not be sent. Please try again shortly.' });
    }

    return res.status(200).json({
      success: true,
      data: { phone, expiresInSeconds: OTP_TTL_MS / 1000, resendAfterSeconds: OTP_RESEND_WAIT_MS / 1000 },
    });
  } catch (error) {
    return sendError(res, error);
  }
});

router.post('/otp/verify', otpVerifyLimiter, async (req, res) => {
  const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
  const purpose = req.body.purpose;
  const code = typeof req.body.code === 'string' ? req.body.code.trim() : '';
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    return res.status(400).json({ success: false, code: 'OTP_PHONE_INVALID', message: 'Enter a valid phone number with country code.' });
  }
  if (!isPurpose(purpose) || !/^\d{4,6}$/.test(code)) {
    return res.status(400).json({ success: false, code: 'OTP_INPUT_INVALID', message: 'Enter the six-digit code we sent you.' });
  }
  if (!process.env.TWOFACTOR_API_KEY?.trim()) {
    return res.status(503).json({ success: false, code: 'TWOFACTOR_NOT_CONFIGURED', message: 'SMS verification is not configured on the server.' });
  }

  try {
    const now = new Date();
    const challenge = await prisma.otpChallenge.findFirst({
      where: { phone, purpose, consumedAt: null, expiresAt: { gt: now } },
      orderBy: { createdAt: 'desc' },
    });
    if (!challenge) {
      return res.status(400).json({ success: false, code: 'OTP_EXPIRED', message: 'That code has expired. Request a new one.' });
    }
    if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
      return res.status(429).json({ success: false, code: 'OTP_ATTEMPTS_EXCEEDED', message: 'Too many attempts. Request a new code later.' });
    }
    if (!challenge.providerSessionId) {
      return res.status(400).json({ success: false, code: 'OTP_SESSION_UNAVAILABLE', message: 'That code could not be verified. Request a new one.' });
    }

    let matched;
    try {
      matched = await verifyLoginOtp({ sessionId: challenge.providerSessionId, code });
    } catch (error) {
      console.error('2Factor OTP verification failed:', {
        code: error.code || 'UNKNOWN',
        httpStatus: error.providerHttpStatus ?? null,
        providerDetail: error.providerDetail ?? null,
      });
      return res.status(502).json({
        success: false,
        code: 'TWOFACTOR_VERIFY_FAILED',
        message: 'The code could not be verified right now. Please try again.',
      });
    }

    if (!matched) {
      const attempts = challenge.attempts + 1;
      await prisma.otpChallenge.updateMany({
        where: { id: challenge.id, consumedAt: null, attempts: challenge.attempts },
        data: {
          attempts,
          ...(attempts >= OTP_MAX_ATTEMPTS ? { consumedAt: now } : {}),
        },
      });
      return res.status(attempts >= OTP_MAX_ATTEMPTS ? 429 : 400).json({
        success: false,
        code: attempts >= OTP_MAX_ATTEMPTS ? 'OTP_ATTEMPTS_EXCEEDED' : 'OTP_INVALID',
        message: attempts >= OTP_MAX_ATTEMPTS ? 'Too many attempts. Request a new code later.' : 'That code is incorrect. Check it and try again.',
      });
    }

    const sessionToken = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(sessionToken).digest('hex');
    const sessionExpiresAt = new Date(now.getTime() + SESSION_TTL_MS);
    const result = await prisma.$transaction(async (tx) => {
      const verifiedAt = new Date();
      const claimed = await tx.otpChallenge.updateMany({
        where: {
          id: challenge.id,
          consumedAt: null,
          attempts: challenge.attempts,
          expiresAt: { gt: verifiedAt },
        },
        data: { consumedAt: verifiedAt },
      });
      if (claimed.count !== 1) {
        throw authError(409, 'OTP_ALREADY_USED', 'That code has already been used. Request a new one.');
      }

      let user = await tx.user.findUnique({ where: { phone } });
      if (purpose === 'register' && user) {
        throw authError(409, 'PHONE_ALREADY_REGISTERED', 'An account already uses this phone number. Sign in instead.');
      }
      if (purpose === 'login' && !user) {
        throw authError(404, 'PHONE_NOT_REGISTERED', 'No account uses this phone number. Create an account first.');
      }
      if (user && !user.isActive) {
        throw authError(403, 'ACCOUNT_DISABLED', 'This account has been deactivated.');
      }

      if (user) {
        user = await tx.user.update({
          where: { id: user.id },
          data: { isPhoneVerified: true, lastLogin: now },
          select: publicUserSelect,
        });
      } else {
        user = await tx.user.create({
          data: { phone, isPhoneVerified: true, lastLogin: now },
          select: publicUserSelect,
        });
      }

      const session = await tx.authSession.create({
        data: { userId: user.id, tokenHash, expiresAt: sessionExpiresAt },
        select: { id: true, expiresAt: true },
      });
      return { user, session };
    });

    return res.status(200).json({
      success: true,
      data: { token: sessionToken, expiresAt: result.session.expiresAt, user: result.user },
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ success: false, code: 'PHONE_ALREADY_REGISTERED', message: 'An account already uses this phone number. Sign in instead.' });
    }
    return sendError(res, error);
  }
});

router.post('/logout', protect, async (req, res) => {
  try {
    await prisma.authSession.updateMany({
      where: { id: req.authSessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return res.status(200).json({ success: true });
  } catch (error) {
    return sendError(res, error);
  }
});

router.delete('/account', protect, async (req, res) => {
  try {
    // Prisma cascades deletion to the profile and account-owned related records.
    await prisma.user.delete({ where: { id: req.user.id } });
    return res.status(200).json({ success: true, message: 'Account deleted.' });
  } catch (error) {
    return sendError(res, error);
  }
});

/** GET /api/auth/me returns the currently authenticated user's account. */
router.get('/me', protect, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        ...publicUserSelect,
        profile: { include: { partnerPreference: true } },
      },
    });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const hasRequiredPhotos = Boolean(user.profile?.profilePhoto);
    const profileComplete = Boolean(user.profile) && hasRequiredPhotos;
    if (user.isProfileComplete !== profileComplete) {
      user.isProfileComplete = profileComplete;
      await prisma.user.update({ where: { id: user.id }, data: { isProfileComplete: profileComplete } });
    }
    let userWithPhotoUrls = user;
    try {
      userWithPhotoUrls = await resolveProfilePhotoUrls(user);
    } catch (error) {
      // A Storage signing outage should not prevent an otherwise valid user
      // session from loading the dashboard. The stored reference remains in
      // the response so the app can still render the rest of the profile.
      console.warn('Profile photo URL signing failed during account load:', error.message);
    }
    return res.status(200).json({
      success: true,
      data: userWithPhotoUrls,
    });
  } catch (error) {
    return sendError(res, error);
  }
});

export default router;
