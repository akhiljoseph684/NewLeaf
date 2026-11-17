import { Request, Response, NextFunction } from 'express';
import { Project } from '../projects/project.model.js';
import { ProjectRoom } from './projectRoom.model.js';

export const getProjectRooms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;

    const project = await Project.findOne({ slug, status: 'published' }).lean();
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const rooms = await ProjectRoom.find({
      project: project._id,
      isPublished: true,
    })
      .populate('roomType', 'name slug description coverImage')
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: rooms,
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectRoomBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug, roomSlug } = req.params;

    const project = await Project.findOne({ slug, status: 'published' }).lean();
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const room = await ProjectRoom.findOne({
      project: project._id,
      slug: roomSlug,
      isPublished: true,
    })
      .populate('roomType', 'name slug description coverImage')
      .lean();

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Project room not found',
      });
    }

    res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    next(error);
  }
};

