import { Request, Response, NextFunction } from 'express';
import { Service } from './service.model.js';
import { RoomType } from '../roomTypes/roomType.model.js';
import { ProjectRoom } from '../projectRooms/projectRoom.model.js';
import { Project } from '../projects/project.model.js';
import { Media } from '../media/media.model.js';

export const getServices = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const services = await Service.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

export const getServiceBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;

    const service = await Service.findOne({ slug, isActive: true }).lean();
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
      });
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Automatically collects relevant photographs and projects for a service.
 * A project without the relevant room collection is NEVER returned.
 */
export const getServiceProjects = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;

    const service = await Service.findOne({ slug, isActive: true }).lean();
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found',
      });
    }

    // Determine target room slugs
    let roomTypeSlugs = service.matchingRoomTypeSlugs || [];
    if (roomTypeSlugs.length === 0) {
      // Automatic slug normalization fallback
      if (slug.includes('kitchen')) roomTypeSlugs = ['kitchen', 'modular-kitchen'];
      else if (slug.includes('wardrobe')) roomTypeSlugs = ['wardrobe', 'walk-in-wardrobe'];
      else if (slug.includes('living')) roomTypeSlugs = ['living-room'];
      else if (slug.includes('tv')) roomTypeSlugs = ['tv-unit'];
      else if (slug.includes('bedroom')) roomTypeSlugs = ['bedroom', 'master-bedroom', 'guest-bedroom'];
      else if (slug.includes('furniture')) roomTypeSlugs = ['living-room', 'bedroom', 'study'];
    }

    // For complete home / turnkey solutions, all published projects apply
    const isWholeHome = slug.includes('complete-home') || slug.includes('turnkey');

    let matchingRoomTypeIds: any[] = [];
    if (!isWholeHome && roomTypeSlugs.length > 0) {
      const roomTypes = await RoomType.find({ slug: { $in: roomTypeSlugs } }).lean();
      matchingRoomTypeIds = roomTypes.map((rt) => rt._id);
    }

    // Find ProjectRooms matching roomTypes or all published rooms if whole home
    const roomQuery: Record<string, any> = { isPublished: true };
    if (!isWholeHome && matchingRoomTypeIds.length > 0) {
      roomQuery.roomType = { $in: matchingRoomTypeIds };
    }

    const matchingRooms = await ProjectRoom.find(roomQuery)
      .populate({
        path: 'project',
        match: { status: 'published' },
        select: 'ownerName showOwnerName slug propertyType location coverImage isFeatured',
      })
      .populate('roomType', 'name slug')
      .lean();

    // Filter out rooms whose project was not published (populated project is null)
    const validRooms = matchingRooms.filter((r) => r.project != null);

    // Collect unique projects that contain this room collection
    const projectMap = new Map<string, any>();
    const aggregatedPhotographs: Array<{
      id: string;
      url: string;
      altText: string;
      caption?: string;
      roomTitle: string;
      roomTypeSlug: string;
      project: {
        slug: string;
        title: string;
        location: string;
        propertyType: string;
      };
    }> = [];

    for (const room of validRooms) {
      const proj: any = room.project;
      const projId = proj._id.toString();

      if (!projectMap.has(projId)) {
        projectMap.set(projId, {
          _id: proj._id,
          slug: proj.slug,
          displayTitle: proj.showOwnerName && proj.ownerName ? `${proj.ownerName} Residence` : `${proj.propertyType} - ${proj.location}`,
          location: proj.location,
          propertyType: proj.propertyType,
          coverImage: proj.coverImage,
        });
      }

      // Add photographs
      if (room.images && Array.isArray(room.images)) {
        for (const img of room.images) {
          aggregatedPhotographs.push({
            id: img._id?.toString() || `${proj.slug}-${img.displayOrder}`,
            url: img.url,
            altText: img.altText || `${service.name} in ${proj.location}`,
            caption: img.caption || `${room.title} - ${proj.location}`,
            roomTitle: room.title,
            roomTypeSlug: (room.roomType as any)?.slug || '',
            project: {
              slug: proj.slug,
              title: proj.showOwnerName && proj.ownerName ? `${proj.ownerName} Residence` : `${proj.propertyType} - ${proj.location}`,
              location: proj.location,
              propertyType: proj.propertyType,
            },
          });
        }
      }
    }

    // Also include media explicitly tagged with serviceId if any
    const taggedMedia = await Media.find({ serviceIds: service._id })
      .populate({
        path: 'project',
        match: { status: 'published' },
        select: 'ownerName showOwnerName slug propertyType location',
      })
      .lean();

    for (const item of taggedMedia) {
      if (item.project) {
        const proj: any = item.project;
        aggregatedPhotographs.push({
          id: item._id.toString(),
          url: item.optimizedUrl || item.originalUrl,
          altText: item.altText,
          caption: item.caption,
          roomTitle: service.name,
          roomTypeSlug: service.slug,
          project: {
            slug: proj.slug,
            title: proj.showOwnerName && proj.ownerName ? `${proj.ownerName} Residence` : `${proj.propertyType} - ${proj.location}`,
            location: proj.location,
            propertyType: proj.propertyType,
          },
        });
      }
    }

    res.status(200).json({
      success: true,
      data: {
        service,
        projects: Array.from(projectMap.values()),
        photographs: aggregatedPhotographs,
        totalPhotographs: aggregatedPhotographs.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

