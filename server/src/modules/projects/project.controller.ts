import { Request, Response, NextFunction } from 'express';
import { Project } from './project.model.js';
import { ProjectRoom } from '../projectRooms/projectRoom.model.js';

export const getProjects = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 12;
    const skip = (page - 1) * limit;

    const { category, propertyType, search } = req.query;

    const query: Record<string, any> = { status: 'published' };

    if (category && typeof category === 'string' && category !== 'All') {
      query.projectCategory = new RegExp(category, 'i');
    }

    if (propertyType && typeof propertyType === 'string' && propertyType !== 'All') {
      query.propertyType = new RegExp(propertyType, 'i');
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { location: searchRegex },
        { ownerName: searchRegex },
        { propertyType: searchRegex },
        { projectCategory: searchRegex },
        { description: searchRegex },
      ];
    }

    const [projects, total] = await Promise.all([
      Project.find(query)
        .sort({ isFeatured: -1, completionDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(query),
    ]);

    // Sanitize ownerName if showOwnerName is false
    const sanitizedProjects = projects.map((p) => ({
      ...p,
      ownerName: p.showOwnerName ? p.ownerName : undefined,
      displayTitle: p.showOwnerName ? `${p.ownerName} Residence` : `${p.propertyType} - ${p.location}`,
    }));

    res.status(200).json({
      success: true,
      data: sanitizedProjects,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedProjects = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const projects = await Project.find({ status: 'published', isFeatured: true })
      .sort({ completionDate: -1, createdAt: -1 })
      .limit(6)
      .lean();

    const sanitizedProjects = projects.map((p) => ({
      ...p,
      ownerName: p.showOwnerName ? p.ownerName : undefined,
      displayTitle: p.showOwnerName ? `${p.ownerName} Residence` : `${p.propertyType} - ${p.location}`,
    }));

    res.status(200).json({
      success: true,
      data: sanitizedProjects,
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;

    const project = await Project.findOne({ slug, status: 'published' }).lean();

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found or unpublished',
      });
    }

    // Fetch actual published rooms for this specific project
    const rooms = await ProjectRoom.find({
      project: project._id,
      isPublished: true,
    })
      .populate('roomType', 'name slug description coverImage')
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    const sanitizedProject = {
      ...project,
      ownerName: project.showOwnerName ? project.ownerName : undefined,
      displayTitle: project.showOwnerName
        ? `${project.ownerName} Residence`
        : `${project.propertyType} - ${project.location}`,
      rooms,
    };

    res.status(200).json({
      success: true,
      data: sanitizedProject,
    });
  } catch (error) {
    next(error);
  }
};

