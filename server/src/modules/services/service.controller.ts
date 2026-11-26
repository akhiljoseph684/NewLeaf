import { Request, Response, NextFunction } from "express";
import { Service } from "./service.model.js";
import { RoomType } from "../roomTypes/roomType.model.js";
import { ProjectRoom } from "../projectRooms/projectRoom.model.js";
import { Media } from "../media/media.model.js";
import { Project } from "../projects/project.model.js";

export const getServices = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const services = await Service.find({ isActive: true })
      .sort({ createdAt: 1, name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

export const getServiceBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { slug } = req.params;

    const service = await Service.findOne({ slug, isActive: true }).lean();
    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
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
 * Requirement 10: Collects photographs and projects for a service.
 * No fallback normalization when matchingRoomTypeSlugs is empty.
 * Returns an empty project result cleanly if no room categories match.
 */

export const getServiceProjects = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { slug } = req.params;

    const service = await Service.findOne({
      slug,
      isActive: true,
    }).lean();

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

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

    // Helper to generate project display title
    const getProjectTitle = (project: any) =>
      project.showOwnerName && project.ownerName
        ? `${project.ownerName} Residence`
        : `${project.propertyType} - ${project.location}`;

    // Helper to add unique projects
    const addProject = (project: any) => {
      if (!project) return;

      const projectId = project._id.toString();

      if (!projectMap.has(projectId)) {
        projectMap.set(projectId, {
          _id: project._id,
          slug: project.slug,
          displayTitle: getProjectTitle(project),
          location: project.location,
          propertyType: project.propertyType,
          coverImage: project.coverImage,
        });
      }
    };

    // ==========================================
    // 1. FETCH PROJECTS MATCHING SERVICE ID
    // ==========================================

    const directProjects = await Project.find({
      projectServices: service._id,
      status: "published",
    }).lean();

    directProjects.forEach((project: any) => {
      addProject(project);
    });

    // ==========================================
    // 2. FETCH PROJECT ROOMS MATCHING ROOM TYPES
    // ==========================================

    const roomTypeSlugs = service.matchingRoomTypeSlugs || [];

    if (roomTypeSlugs.length > 0) {
      const roomTypes = await RoomType.find({
        slug: { $in: roomTypeSlugs },
      }).lean();

      const matchingRoomTypeIds = roomTypes.map((roomType) => roomType._id);

      if (matchingRoomTypeIds.length > 0) {
        const matchingRooms = await ProjectRoom.find({
          roomType: { $in: matchingRoomTypeIds },
          isPublished: true,
        })
          .populate({
            path: "project",
            match: { status: "published" },
            select:
              "ownerName showOwnerName slug propertyType location coverImage isFeatured",
          })
          .populate("roomType", "name slug")
          .lean();

        const validRooms = matchingRooms.filter((room) => room.project != null);

        for (const room of validRooms) {
          const project: any = room.project;

          addProject(project);

          // Add room photographs
          if (room.images && Array.isArray(room.images)) {
            for (const img of room.images) {
              aggregatedPhotographs.push({
                id:
                  img._id?.toString() || `${project.slug}-${img.displayOrder}`,
                url: img.url,
                altText:
                  img.altText || `${service.name} in ${project.location}`,
                caption: img.caption || `${room.title} - ${project.location}`,
                roomTitle: room.title,
                roomTypeSlug: (room.roomType as any)?.slug || "",
                project: {
                  slug: project.slug,
                  title: getProjectTitle(project),
                  location: project.location,
                  propertyType: project.propertyType,
                },
              });
            }
          }
        }
      }
    }

    // ==========================================
    // 4. SEND RESPONSE
    // ==========================================

    const projects = Array.from(projectMap.values());

    return res.status(200).json({
      success: true,
      data: {
        service,
        projects,
        photographs: aggregatedPhotographs,
        totalProjects: projects.length,
        totalPhotographs: aggregatedPhotographs.length,
      },
    });
  } catch (error) {
    next(error);
  }
};
