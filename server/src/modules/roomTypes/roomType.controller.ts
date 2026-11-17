import { Request, Response, NextFunction } from 'express';
import { RoomType } from './roomType.model.js';

export const getRoomTypes = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const roomTypes = await RoomType.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: roomTypes,
    });
  } catch (error) {
    next(error);
  }
};

export const getRoomTypeBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;

    const roomType = await RoomType.findOne({ slug, isActive: true }).lean();
    if (!roomType) {
      return res.status(404).json({
        success: false,
        message: 'Room category not found',
      });
    }

    res.status(200).json({
      success: true,
      data: roomType,
    });
  } catch (error) {
    next(error);
  }
};

