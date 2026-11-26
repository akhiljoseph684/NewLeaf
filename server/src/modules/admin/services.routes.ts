import express, { Request, Response, NextFunction } from 'express';
import { Service } from '../../modules/services/service.model.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { slugify } from '../../utils/slugify.js';

const router = express.Router();

router.use(requireAuth);

// GET all services for admin
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const services = await Service.find().sort({ createdAt: 1, name: 1 }).lean();
    res.json({ success: true, data: services });
  } catch (err) {
    next(err);
  }
});

// POST create service
router.post('/', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      name,
      slug: rawSlug,
      description,
      content,
      coverImage,
      matchingRoomTypeSlugs,
      isActive,
      seo,
    } = req.body;

    if (!name || !description || !coverImage) {
      return res.status(400).json({ success: false, message: 'Name, description, and coverImage are required' });
    }

    // Requirement 11 & Task 1: Auto-generate slug from name if not provided
    const slug = (rawSlug && rawSlug.trim()) ? slugify(rawSlug) : slugify(name);

    if (!slug) {
      return res.status(400).json({ success: false, message: 'Valid service name is required to generate slug' });
    }

    // Case-insensitive uniqueness check for Service slug
    const existingSlug = await Service.findOne({
      slug: { $regex: new RegExp(`^${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    });
    if (existingSlug) {
      return res.status(409).json({ success: false, message: `A service with the slug "${slug}" already exists.` });
    }

    const service = await Service.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      content: {
        overview: content?.overview?.trim() || '',
        features: Array.isArray(content?.features) ? content.features.map((f: string) => f.trim()).filter(Boolean) : [],
        deliverables: Array.isArray(content?.deliverables) ? content.deliverables.map((d: string) => d.trim()).filter(Boolean) : [],
      },
      coverImage: coverImage.trim(),
      matchingRoomTypeSlugs: Array.isArray(matchingRoomTypeSlugs)
        ? matchingRoomTypeSlugs.map((s: string) => s.trim()).filter(Boolean)
        : [],
      isActive: isActive !== false,
      seo: seo || {},
    });

    res.status(201).json({ success: true, data: service });
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A service with this name or slug already exists.',
      });
    }
    next(err);
  }
});

// PUT update service
router.put('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      name,
      slug: rawSlug,
      description,
      content,
      coverImage,
      matchingRoomTypeSlugs,
      isActive,
      seo,
    } = req.body;

    const existing = await Service.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (coverImage !== undefined) updateData.coverImage = coverImage.trim();
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (seo !== undefined) updateData.seo = seo;

    // Slug management: check uniqueness if name or slug changes
    const targetSlug = rawSlug && rawSlug.trim()
      ? slugify(rawSlug)
      : name && name.trim() && name.trim() !== existing.name
      ? slugify(name)
      : null;

    if (targetSlug && targetSlug !== existing.slug) {
      const duplicate = await Service.findOne({
        slug: { $regex: new RegExp(`^${targetSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
        _id: { $ne: existing._id },
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: `A service with the slug "${targetSlug}" already exists.`,
        });
      }
      updateData.slug = targetSlug;
    }

    if (content !== undefined) {
      updateData.content = {
        overview: content.overview !== undefined ? content.overview.trim() : existing.content.overview,
        features: Array.isArray(content.features)
          ? content.features.map((f: string) => f.trim()).filter(Boolean)
          : existing.content.features,
        deliverables: Array.isArray(content.deliverables)
          ? content.deliverables.map((d: string) => d.trim()).filter(Boolean)
          : existing.content.deliverables,
      };
    }

    if (matchingRoomTypeSlugs !== undefined) {
      updateData.matchingRoomTypeSlugs = Array.isArray(matchingRoomTypeSlugs)
        ? matchingRoomTypeSlugs.map((s: string) => s.trim()).filter(Boolean)
        : [];
    }

    const updated = await Service.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    res.json({ success: true, data: updated });
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A service with this name or slug already exists.',
      });
    }
    next(err);
  }
});

// DELETE service
router.delete('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.json({ success: true, message: 'Service deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
