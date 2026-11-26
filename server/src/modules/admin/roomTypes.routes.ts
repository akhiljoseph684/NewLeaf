import express, { Request, Response, NextFunction } from 'express';
import { RoomType } from '../../modules/roomTypes/roomType.model.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { slugify } from '../../utils/slugify.js';

const router = express.Router();

router.use(requireAuth);

// GET all room types (including inactive)
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const roomTypes = await RoomType.find().sort({ createdAt: 1, name: 1 }).lean();
    res.json({ success: true, data: roomTypes });
  } catch (err) {
    next(err);
  }
});

// GET single room type
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const roomType = await RoomType.findById(req.params.id).lean();
    if (!roomType) {
      return res.status(404).json({ success: false, message: 'Room type not found' });
    }
    res.json({ success: true, data: roomType });
  } catch (err) {
    next(err);
  }
});

// POST create room type
router.post('/', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, slug: rawSlug, description, coverImage, isActive } = req.body;
    if (!name || !coverImage) {
      return res.status(400).json({ success: false, message: 'name and coverImage are required' });
    }

    // Auto-generate slug from name if not provided
    const slug = (rawSlug && rawSlug.trim()) ? slugify(rawSlug) : slugify(name);

    if (!slug) {
      return res.status(400).json({ success: false, message: 'Valid name is required to generate slug' });
    }

    // Case-insensitive uniqueness check for RoomType slug
    const existing = await RoomType.findOne({
      slug: { $regex: new RegExp(`^${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    });
    if (existing) {
      return res.status(409).json({ success: false, message: `A room category with the slug "${slug}" already exists.` });
    }

    const roomType = await RoomType.create({
      name: name.trim(),
      slug,
      description: description ? description.trim() : '',
      coverImage: coverImage.trim(),
      isActive: isActive !== false,
    });

    res.status(201).json({ success: true, data: roomType });
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A room category with this name or slug already exists.',
      });
    }
    next(err);
  }
});

// PUT update room type
router.put('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await RoomType.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Room type not found' });
    }

    const updateData: any = {};
    const { name, slug: rawSlug, description, coverImage, isActive } = req.body;

    if (name !== undefined) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (coverImage !== undefined) updateData.coverImage = coverImage.trim();
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);

    // Auto-generate and check slug if name or slug intentionally changed
    const targetSlug = rawSlug && rawSlug.trim()
      ? slugify(rawSlug)
      : name && name.trim() && name.trim() !== existing.name
      ? slugify(name)
      : null;

    if (targetSlug && targetSlug !== existing.slug) {
      const duplicate = await RoomType.findOne({
        slug: { $regex: new RegExp(`^${targetSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
        _id: { $ne: existing._id },
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: `A room category with the slug "${targetSlug}" already exists.`,
        });
      }
      updateData.slug = targetSlug;
    }

    const roomType = await RoomType.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    res.json({ success: true, data: roomType });
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A room category with this name or slug already exists.',
      });
    }
    next(err);
  }
});

// DELETE room type
router.delete('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const roomType = await RoomType.findByIdAndDelete(req.params.id);
    if (!roomType) {
      return res.status(404).json({ success: false, message: 'Room type not found' });
    }
    res.json({ success: true, message: 'Room type deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
