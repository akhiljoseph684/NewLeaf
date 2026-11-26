import { Router, Request, Response, NextFunction } from 'express';
import { Comparison } from './comparison.model.js';

const router = Router();

// GET all published transformations for public website (sorted newest first)
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const rawComparisons = await Comparison.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .lean();

    const comparisons = rawComparisons.map((c: any) => ({
      ...c,
      beforeImage: typeof c.beforeImage === 'string'
        ? { url: c.beforeImage, publicId: '' }
        : c.beforeImage || { url: '', publicId: '' },
      afterImage: typeof c.afterImage === 'string'
        ? { url: c.afterImage, publicId: '' }
        : c.afterImage || { url: '', publicId: '' },
    }));

    res.json({ success: true, data: comparisons });
  } catch (err) {
    next(err);
  }
});

// GET latest single published transformation
router.get('/latest', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const raw = await Comparison.findOne({ isPublished: true })
      .sort({ createdAt: -1 })
      .lean();

    if (!raw) {
      return res.json({ success: true, data: null });
    }

    const latest = {
      ...raw,
      beforeImage: typeof (raw as any).beforeImage === 'string'
        ? { url: (raw as any).beforeImage, publicId: '' }
        : (raw as any).beforeImage || { url: '', publicId: '' },
      afterImage: typeof (raw as any).afterImage === 'string'
        ? { url: (raw as any).afterImage, publicId: '' }
        : (raw as any).afterImage || { url: '', publicId: '' },
    };

    res.json({ success: true, data: latest });
  } catch (err) {
    next(err);
  }
});

export default router;
