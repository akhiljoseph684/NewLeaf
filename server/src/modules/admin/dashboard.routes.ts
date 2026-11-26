import express, { Request, Response, NextFunction } from 'express';
import { Project } from '../projects/project.model.js';
import { ProjectRoom } from '../projectRooms/projectRoom.model.js';
import { Service } from '../services/service.model.js';
import { RoomType } from '../roomTypes/roomType.model.js';
import { Enquiry } from '../enquiries/enquiry.model.js';
import { Comparison } from '../comparisons/comparison.model.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);
router.use(requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'));

// GET /api/v1/admin/dashboard/stats
router.get('/stats', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [
      totalProjects,
      publishedProjects,
      featuredProjects,
      totalRooms,
      totalServices,
      totalRoomTypes,
      totalEnquiries,
      newEnquiries,
      totalComparisons,
      recentProjects,
      recentEnquiries,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: 'published' }),
      Project.countDocuments({ isFeatured: true }),
      ProjectRoom.countDocuments(),
      Service.countDocuments(),
      RoomType.countDocuments(),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'new' }),
      Comparison.countDocuments(),
      Project.find().sort({ createdAt: -1 }).limit(5).select('ownerName showOwnerName slug propertyType location status coverImage createdAt').lean(),
      Enquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    res.json({
      success: true,
      data: {
        counts: {
          projects: totalProjects,
          publishedProjects,
          featuredProjects,
          rooms: totalRooms,
          services: totalServices,
          roomTypes: totalRoomTypes,
          enquiries: totalEnquiries,
          newEnquiries,
          comparisons: totalComparisons,
        },
        recentProjects,
        recentEnquiries,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
