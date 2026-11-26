import { Router, Request, Response, NextFunction } from 'express';
import { Reel } from './reel.model.js';

const router = Router();

// GET latest 10 published reels for public website ordered strictly by createdAt descending
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const reels = await Reel.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.json({ success: true, data: reels });
  } catch (err) {
    next(err);
  }
});

export default router;
