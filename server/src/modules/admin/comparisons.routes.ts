import express, { Request, Response, NextFunction } from 'express';
import { Comparison } from '../../modules/comparisons/comparison.model.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

const normalizeImage = (img: any) => {
  if (!img) return null;
  if (typeof img === 'string') {
    return { url: img.trim(), publicId: '' };
  }
  if (typeof img === 'object' && img.url) {
    return {
      url: String(img.url).trim(),
      publicId: typeof img.publicId === 'string' ? img.publicId.trim() : '',
    };
  }
  return null;
};

// GET all transformations (sorted newest first)
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const comparisons = await Comparison.find()
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: comparisons });
  } catch (err) {
    next(err);
  }
});

// GET single transformation by ID
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const comparison = await Comparison.findById(req.params.id).lean();
    if (!comparison) {
      return res.status(404).json({ success: false, message: 'Transformation not found' });
    }
    res.json({ success: true, data: comparison });
  } catch (err) {
    next(err);
  }
});

// POST create transformation
router.post('/', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, beforeImage, afterImage, isPublished } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Transformation title is required' });
    }

    const normBefore = normalizeImage(beforeImage);
    const normAfter = normalizeImage(afterImage);

    if (!normBefore || !normBefore.url) {
      return res.status(400).json({ success: false, message: 'Before image is required' });
    }

    if (!normAfter || !normAfter.url) {
      return res.status(400).json({ success: false, message: 'After image is required' });
    }

    const comparison = await Comparison.create({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      beforeImage: normBefore,
      afterImage: normAfter,
      isPublished: isPublished !== false,
    });

    res.status(201).json({ success: true, data: comparison });
  } catch (err) {
    next(err);
  }
});

// PUT update transformation
router.put('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, beforeImage, afterImage, isPublished } = req.body;
    const updateData: any = {};

    if (title !== undefined) {
      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Title cannot be empty' });
      }
      updateData.title = title.trim();
    }

    if (description !== undefined) {
      updateData.description = typeof description === 'string' ? description.trim() : '';
    }

    if (beforeImage !== undefined) {
      const normBefore = normalizeImage(beforeImage);
      if (!normBefore || !normBefore.url) {
        return res.status(400).json({ success: false, message: 'Valid Before image is required' });
      }
      updateData.beforeImage = normBefore;
    }

    if (afterImage !== undefined) {
      const normAfter = normalizeImage(afterImage);
      if (!normAfter || !normAfter.url) {
        return res.status(400).json({ success: false, message: 'Valid After image is required' });
      }
      updateData.afterImage = normAfter;
    }

    if (isPublished !== undefined) {
      updateData.isPublished = Boolean(isPublished);
    }

    const comparison = await Comparison.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!comparison) {
      return res.status(404).json({ success: false, message: 'Transformation not found' });
    }

    res.json({ success: true, data: comparison });
  } catch (err) {
    next(err);
  }
});

// DELETE transformation
router.delete('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const comparison = await Comparison.findByIdAndDelete(req.params.id);
    if (!comparison) {
      return res.status(404).json({ success: false, message: 'Transformation not found' });
    }
    res.json({ success: true, message: 'Transformation deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
