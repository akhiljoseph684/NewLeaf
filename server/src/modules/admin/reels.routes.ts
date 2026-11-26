import express, { Request, Response, NextFunction } from 'express';
import { Reel } from '../../modules/reels/reel.model.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

// GET all reels ordered by latest first
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const reels = await Reel.find()
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: reels });
  } catch (err) {
    next(err);
  }
});

// POST create reel
router.post('/', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, caption, videoUrl, thumbnailUrl, isPublished } = req.body;
    if (!title || !videoUrl) {
      return res.status(400).json({ success: false, message: 'Title and videoUrl are required' });
    }

    const reel = await Reel.create({
      title: title.trim(),
      caption: (caption || '').trim(),
      videoUrl: videoUrl.trim(),
      thumbnailUrl: (thumbnailUrl || '').trim(),
      isPublished: isPublished !== false,
    });

    res.status(201).json({ success: true, data: reel });
  } catch (err) {
    next(err);
  }
});

// PUT update reel
router.put('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, caption, videoUrl, thumbnailUrl, isPublished } = req.body;
    const updateData: any = {};
    if (title !== undefined) updateData.title = title.trim();
    if (caption !== undefined) updateData.caption = (caption || '').trim();
    if (videoUrl !== undefined) updateData.videoUrl = videoUrl.trim();
    if (thumbnailUrl !== undefined) updateData.thumbnailUrl = (thumbnailUrl || '').trim();
    if (isPublished !== undefined) updateData.isPublished = Boolean(isPublished);

    const reel = await Reel.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }
    res.json({ success: true, data: reel });
  } catch (err) {
    next(err);
  }
});

// DELETE reel
router.delete('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reel = await Reel.findByIdAndDelete(req.params.id);
    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }
    res.json({ success: true, message: 'Reel deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
