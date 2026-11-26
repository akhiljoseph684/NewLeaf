import express, { Request, Response, NextFunction } from 'express';
import { DeviceToken } from './deviceToken.model.js';
import { NotificationLog } from './notificationLog.model.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { sendPushNotification } from '../../services/firebase.service.js';

const router = express.Router();

router.use(requireAuth);

// POST register device token
router.post('/register-device', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.body;
    if (!token || typeof token !== 'string' || !token.trim()) {
      return res.status(400).json({ success: false, message: 'Valid FCM device token is required' });
    }

    const userId = (req.session as any)?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized: Session user ID not found' });
    }

    const trimmedToken = token.trim();
    const userAgent = (req.headers['user-agent'] as string) || 'browser';

    await DeviceToken.findOneAndUpdate(
      { token: trimmedToken },
      {
        $set: {
          token: trimmedToken,
          user: userId,
          userAgent,
          isActive: true,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ success: true, message: 'Device token registered successfully' });
  } catch (err) {
    next(err);
  }
});

// POST unregister device token
router.post('/unregister-device', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.body;
    if (!token || typeof token !== 'string' || !token.trim()) {
      return res.status(400).json({ success: false, message: 'Valid FCM device token is required' });
    }

    const userId = (req.session as any)?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized: Session user ID not found' });
    }

    const trimmedToken = token.trim();
    const existing = await DeviceToken.findOne({ token: trimmedToken });

    if (!existing) {
      return res.json({ success: true, message: 'Device token already inactive or not found' });
    }

    // Security check: only allow unregistering own token
    if (existing.user && existing.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Cannot unregister a device token belonging to another user',
      });
    }

    existing.isActive = false;
    await existing.save();

    res.json({ success: true, message: 'Device token deactivated' });
  } catch (err) {
    next(err);
  }
});

// GET notifications config (e.g. VAPID public key if configured)
router.get('/config', async (_req: Request, res: Response) => {
  const vapidKey =
    process.env.FIREBASE_VAPID_KEY ||
    process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ||
    '';
  res.json({ success: true, vapidKey });
});

// POST send test push notification through backend pipeline
router.post('/send-test', requireRole('SUPER_ADMIN', 'ADMIN'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await sendPushNotification(
      'New Leaf Interiors — Test Alert',
      'This is an admin test notification sent via the backend push service.',
      {
        notificationType: 'test',
        actionUrl: '/settings',
      }
    );
    res.json({ success: true, message: 'Test notification dispatched via backend service', data: result });
  } catch (err) {
    next(err);
  }
});

// GET latest notifications for admin client sync
router.get('/latest', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const since = req.query.since ? new Date(req.query.since as string) : new Date(Date.now() - 5 * 60 * 1000);
    const logs = await NotificationLog.find({
      channel: 'firebase',
      createdAt: { $gte: since },
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});

// GET recent notification logs
router.get('/logs', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = parseInt(req.query.limit as string, 10) || 50;
    const logs = await NotificationLog.find().sort({ createdAt: -1 }).limit(limit).lean();
    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});

export default router;
