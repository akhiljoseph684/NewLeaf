import { Request, Response } from 'express';
import { User } from './user.model.js';
import bcrypt from 'bcrypt';
import { ENV } from '../../config/env.js';
import { SESSION_COOKIE_NAME, getCookieDomain, SIXTY_DAYS_MS } from '../../app.js';

// POST /api/v1/auth/login
export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }
  try {
    const user = await User.findOne({ email }).exec();
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Regenerate session ID to prevent session fixation
    req.session.regenerate((regenErr) => {
      if (regenErr) {
        console.error('Session regeneration error:', regenErr);
        return res.status(500).json({ message: 'Failed to initialize session' });
      }

      const now = Date.now();
      const absoluteExpiresAt = now + SIXTY_DAYS_MS;

      // Store only the minimum required admin identity and authorization information
      const sess: any = req.session;
      sess.userId = user._id.toString();
      sess.username = user.username;
      sess.role = user.role;
      sess.loginAt = now;
      sess.absoluteExpiresAt = absoluteExpiresAt;

      // Set cookie expiration strictly to the 60-day absolute expiration date
      req.session.cookie.expires = new Date(absoluteExpiresAt);
      req.session.cookie.maxAge = SIXTY_DAYS_MS;

      // Ensure session is saved to MongoDB before sending response to frontend
      req.session.save((saveErr) => {
        if (saveErr) {
          console.error('Session save error:', saveErr);
          return res.status(500).json({ message: 'Failed to establish persistent session' });
        }

        return res.json({
          message: 'Logged in successfully',
          user: {
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
          },
          session: {
            loginAt: new Date(now).toISOString(),
            expiresAt: new Date(absoluteExpiresAt).toISOString(),
            maxAgeDays: 60,
          },
        });
      });
    });
  } catch (err) {
    console.error('Login error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// POST /api/v1/auth/logout
export function logout(req: Request, res: Response) {
  const isProduction = ENV.NODE_ENV === 'production';
  const cookieDomain = getCookieDomain();

  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error', err);
      return res.status(500).json({ message: 'Could not logout' });
    }

    const cookieOpts = {
      path: '/',
      domain: cookieDomain,
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax' as const,
    };

    res.clearCookie(SESSION_COOKIE_NAME, cookieOpts);
    res.clearCookie('connect.sid', cookieOpts);

    return res.json({ message: 'Logged out successfully' });
  });
}

// GET /api/v1/auth/me
export async function me(req: Request, res: Response) {
  const sess: any = req.session;
  if (!sess?.userId) {
    return res.status(401).json({ message: 'Not authenticated' });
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

  try {
    const user = await User.findById(sess.userId).select('-passwordHash').exec();
    if (!user) {
      req.session.destroy(() => {});
      return res.status(401).json({ message: 'User not found' });
    }
    return res.json({
      user,
      session: {
        loginAt: sess.loginAt ? new Date(sess.loginAt).toISOString() : undefined,
        expiresAt: sess.absoluteExpiresAt ? new Date(sess.absoluteExpiresAt).toISOString() : undefined,
        remainingDays: sess.absoluteExpiresAt
          ? Math.max(0, Math.round((sess.absoluteExpiresAt - now) / (1000 * 60 * 60 * 24)))
          : undefined,
      },
    });
  } catch (err) {
    console.error('Me error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
