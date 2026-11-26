import express, { Request, Response, NextFunction } from 'express';
import { Project } from '../../modules/projects/project.model.js';
import { ProjectRoom } from '../../modules/projectRooms/projectRoom.model.js';
import { Service } from '../../modules/services/service.model.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { slugify } from '../../utils/slugify.js';

const router = express.Router();

router.use(requireAuth);

// GET all projects (Admin view: can see drafts, published, archived)
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 50;
    const skip = (page - 1) * limit;

    const { status, search } = req.query;
    const query: Record<string, any> = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { ownerName: searchRegex },
        { location: searchRegex },
        { propertyType: searchRegex },
      ];
    }

    const [projects, total] = await Promise.all([
      Project.find(query)
        .populate('projectServices', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(query),
    ]);

    // Include room counts for each project
    const projectsWithCounts = await Promise.all(
      projects.map(async (p) => {
        const roomCount = await ProjectRoom.countDocuments({ project: p._id });
        return {
          ...p,
          roomCount,
        };
      })
    );

    res.json({
      success: true,
      data: projectsWithCounts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET single project by ID with its rooms
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('projectServices', 'name slug')
      .lean();
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    const rooms = await ProjectRoom.find({ project: project._id })
      .populate('roomType', 'name slug')
      .sort({ displayOrder: 1 })
      .lean();

    res.json({
      success: true,
      data: {
        ...project,
        rooms,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST create project
router.post('/', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      ownerName,
      showOwnerName,
      slug: rawSlug,
      projectServices,
      propertyType,
      location,
      description,
      coverImage,
      isFeatured,
      status,
      seo,
    } = req.body;

    if (!ownerName || !propertyType || !location || !description || !coverImage) {
      return res.status(400).json({ success: false, message: 'Missing required project fields' });
    }

    // Auto-generate slug if not provided
    const slugBase = (rawSlug && rawSlug.trim()) ? rawSlug : `${ownerName}-${propertyType}-${location}`;
    const slug = slugify(slugBase);

    const existing = await Project.findOne({ slug });
    if (existing) {
      return res.status(400).json({ success: false, message: `Project slug "${slug}" already exists` });
    }

    // Requirement 12: Validate projectServices against actual Service records
    let validServices: any[] = [];
    if (Array.isArray(projectServices) && projectServices.length > 0) {
      const services = await Service.find({ _id: { $in: projectServices } }).select('_id');
      validServices = services.map((s) => s._id);
    }

    const project = await Project.create({
      ownerName: ownerName.trim(),
      showOwnerName: showOwnerName !== false,
      slug,
      projectServices: validServices,
      propertyType: propertyType.trim(),
      location: location.trim(),
      description: description.trim(),
      coverImage: coverImage.trim(),
      isFeatured: Boolean(isFeatured),
      status: status || 'draft',
      seo: seo || {},
    });

    res.status(201).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
});

// PUT update project
router.put('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await Project.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const updateData: any = {};
    const {
      ownerName,
      showOwnerName,
      slug: rawSlug,
      projectServices,
      propertyType,
      location,
      description,
      coverImage,
      isFeatured,
      status,
      seo,
    } = req.body;

    if (ownerName !== undefined) updateData.ownerName = ownerName.trim();
    if (showOwnerName !== undefined) updateData.showOwnerName = Boolean(showOwnerName);
    if (propertyType !== undefined) updateData.propertyType = propertyType.trim();
    if (location !== undefined) updateData.location = location.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (coverImage !== undefined) updateData.coverImage = coverImage.trim();
    if (isFeatured !== undefined) updateData.isFeatured = Boolean(isFeatured);
    if (status !== undefined) updateData.status = status;
    if (seo !== undefined) updateData.seo = seo;

    // Check slug if intentionally changed
    if (rawSlug && rawSlug.trim() && rawSlug !== existing.slug) {
      const newSlug = slugify(rawSlug);
      const duplicate = await Project.findOne({ slug: newSlug, _id: { $ne: existing._id } });
      if (duplicate) {
        return res.status(400).json({ success: false, message: `Slug "${newSlug}" is already in use by another project` });
      }
      updateData.slug = newSlug;
    }

    // Validate projectServices if supplied
    if (projectServices !== undefined) {
      if (Array.isArray(projectServices) && projectServices.length > 0) {
        const services = await Service.find({ _id: { $in: projectServices } }).select('_id');
        updateData.projectServices = services.map((s) => s._id);
      } else {
        updateData.projectServices = [];
      }
    }

    const updated = await Project.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })
      .populate('projectServices', 'name slug');

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE project (and cascade delete its rooms)
router.delete('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Cascade delete rooms associated with this project
    await ProjectRoom.deleteMany({ project: project._id });

    res.json({ success: true, message: 'Project and associated rooms deleted' });
  } catch (err) {
    next(err);
  }
});

// --- PROJECT ROOM MANAGEMENT ---

// POST create room for a project
router.post('/:projectId/rooms', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params;
    const { roomType, title, slug: rawSlug, description, images, displayOrder, isPublished } = req.body;

    if (!roomType || !title) {
      return res.status(400).json({ success: false, message: 'roomType and title are required' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Auto-generate slug from title if not given
    const slug = (rawSlug && rawSlug.trim()) ? slugify(rawSlug) : slugify(title);

    const room = await ProjectRoom.create({
      project: project._id,
      roomType,
      title: title.trim(),
      slug,
      description: description ? description.trim() : '',
      images: images || [],
      displayOrder: displayOrder || 0,
      isPublished: isPublished !== false,
    });

    res.status(201).json({ success: true, data: room });
  } catch (err) {
    next(err);
  }
});

// PUT update room
router.put('/:projectId/rooms/:roomId', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updateData = { ...req.body };
    if (updateData.title) updateData.title = updateData.title.trim();
    if (updateData.slug) updateData.slug = slugify(updateData.slug);

    const room = await ProjectRoom.findOneAndUpdate(
      { _id: req.params.roomId, project: req.params.projectId },
      updateData,
      { new: true, runValidators: true }
    );
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }
    res.json({ success: true, data: room });
  } catch (err) {
    next(err);
  }
});

// DELETE room
router.delete('/:projectId/rooms/:roomId', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const room = await ProjectRoom.findOneAndDelete({
      _id: req.params.roomId,
      project: req.params.projectId,
    });
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }
    res.json({ success: true, message: 'Room deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
