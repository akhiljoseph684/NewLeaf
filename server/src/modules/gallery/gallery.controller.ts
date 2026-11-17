import { Request, Response, NextFunction } from 'express';
import { RoomType } from '../roomTypes/roomType.model.js';
import { ProjectRoom } from '../projectRooms/projectRoom.model.js';

export const getGalleryRooms = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const roomTypes = await RoomType.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    // Calculate photograph counts and sample images per room type
    const roomTypesWithStats = await Promise.all(
      roomTypes.map(async (rt) => {
        const rooms = await ProjectRoom.find({
          roomType: rt._id,
          isPublished: true,
        })
          .populate({
            path: 'project',
            match: { status: 'published' },
            select: 'status',
          })
          .lean();

        const publishedRooms = rooms.filter((r) => r.project != null);
        let totalImages = 0;
        let previewImages: string[] = [];

        publishedRooms.forEach((r) => {
          if (r.images && r.images.length > 0) {
            totalImages += r.images.length;
            r.images.forEach((img) => {
              if (previewImages.length < 4 && img.url) {
                previewImages.push(img.url);
              }
            });
          }
        });

        return {
          ...rt,
          totalProjects: publishedRooms.length,
          totalImages,
          previewImages,
        };
      })
    );

    res.status(200).json({
      success: true,
      data: roomTypesWithStats,
    });
  } catch (error) {
    next(error);
  }
};

export const getGalleryByRoomSlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 18;

    const roomType = await RoomType.findOne({ slug, isActive: true }).lean();
    if (!roomType) {
      return res.status(404).json({
        success: false,
        message: 'Gallery category not found',
      });
    }

    const rooms = await ProjectRoom.find({
      roomType: roomType._id,
      isPublished: true,
    })
      .populate({
        path: 'project',
        match: { status: 'published' },
        select: 'ownerName showOwnerName slug propertyType location coverImage',
      })
      .lean();

    const validRooms = rooms.filter((r) => r.project != null);

    // Aggregate all images with project references
    const allImages: Array<{
      id: string;
      url: string;
      altText: string;
      caption?: string;
      roomTitle: string;
      project: {
        slug: string;
        title: string;
        location: string;
        propertyType: string;
      };
    }> = [];

    for (const room of validRooms) {
      const proj: any = room.project;
      if (room.images && Array.isArray(room.images)) {
        for (const img of room.images) {
          allImages.push({
            id: img._id?.toString() || `${proj.slug}-${img.displayOrder}`,
            url: img.url,
            altText: img.altText || `${roomType.name} in ${proj.location}`,
            caption: img.caption || `${room.title} - ${proj.location}`,
            roomTitle: room.title,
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

    // Pagination
    const total = allImages.length;
    const startIndex = (page - 1) * limit;
    const paginatedImages = allImages.slice(startIndex, startIndex + limit);

    // Also get related room categories for quick navigation
    const relatedCategories = await RoomType.find({
      isActive: true,
      slug: { $ne: slug },
    })
      .select('name slug coverImage')
      .limit(6)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        roomType,
        images: paginatedImages,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
        relatedCategories,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedGallery = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // Collect up to 10 curated images from featured or published projects across different room types
    const rooms = await ProjectRoom.find({ isPublished: true })
      .populate({
        path: 'project',
        match: { status: 'published' },
        select: 'ownerName showOwnerName slug propertyType location isFeatured',
      })
      .populate('roomType', 'name slug')
      .sort({ displayOrder: 1 })
      .limit(20)
      .lean();

    const validRooms = rooms.filter((r) => r.project != null);
    const featuredItems: any[] = [];

    for (const room of validRooms) {
      const proj: any = room.project;
      if (room.images && room.images.length > 0) {
        const coverImg = room.images.find((i) => i.isCover) || room.images[0];
        featuredItems.push({
          id: coverImg._id?.toString() || `${proj.slug}-${room.slug}`,
          url: coverImg.url,
          altText: coverImg.altText || `${room.title} - New Leaf Interiors`,
          caption: coverImg.caption || `${room.title} at ${proj.location}`,
          roomTitle: room.title,
          roomType: (room.roomType as any)?.name || 'Interior Space',
          roomTypeSlug: (room.roomType as any)?.slug || 'gallery',
          project: {
            slug: proj.slug,
            title: proj.showOwnerName && proj.ownerName ? `${proj.ownerName} Residence` : `${proj.propertyType} - ${proj.location}`,
            location: proj.location,
          },
        });
        if (featuredItems.length >= 10) break;
      }
    }

    res.status(200).json({
      success: true,
      data: featuredItems,
    });
  } catch (error) {
    next(error);
  }
};

