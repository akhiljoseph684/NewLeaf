import { Request, Response, NextFunction } from 'express';
import { User } from '../modules/auth/user.model.js';
import { SESSION_COOKIE_NAME, getCookieDomain } from '../app.js';
import { ENV } from '../config/env.js';

// Ensure session exists and has not exceeded 60-day absolute expiration
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const sess = req.session as any;
  if (!sess?.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Validate absolute 60-day expiration
  const now = Date.now();
  if (sess.absoluteExpiresAt && now >= sess.absoluteExpiresAt) {
    req.session.destroy(() => {});
    res.clearCookie(SESSION_COOKIE_NAME, {
      path: '/',
      domain: getCookieDomain(),
      httpOnly: true,
      secure: ENV.NODE_ENV === 'production',
      sameSite: 'lax',
    });
    return res.status(401).json({
      message: 'Session has expired (60-day limit reached). Please sign in again.',
      code: 'SESSION_EXPIRED',
    });
  }

  return next();
}

export function requireRole(...roles: ('SUPER_ADMIN' | 'ADMIN' | 'EDITOR')[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const sessionAny = req.session as any;
    if (!sessionAny?.userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Validate absolute 60-day expiration
    const now = Date.now();
    if (sessionAny.absoluteExpiresAt && now >= sessionAny.absoluteExpiresAt) {
      req.session.destroy(() => {});
      res.clearCookie(SESSION_COOKIE_NAME, {
        path: '/',
        domain: getCookieDomain(),
        httpOnly: true,
        secure: ENV.NODE_ENV === 'production',
        sameSite: 'lax',
      });
      return res.status(401).json({
        message: 'Session has expired (60-day limit reached). Please sign in again.',
        code: 'SESSION_EXPIRED',
      });
    }

    try {
      const user = await User.findById(sessionAny.userId).exec();
      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }
      if (roles.includes(user.role)) {
        (req as any).user = user;
        return next();
      }
      return res.status(403).json({ message: 'Forbidden: insufficient role' });
    } catch (err) {
      console.error('Auth error', err);
      return res.status(500).json({ message: 'Internal server error' });
    }
  };
}
