import { Request, Response, NextFunction } from 'express';
import { Settings } from './settings.model.js';

export const getPublicSettings = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    let settings = await Settings.findOne().lean();

    if (!settings) {
      // Return default verified business information as defined in Master Prompt Section 1
      settings = {
        businessName: 'New Leaf Interiors',
        founderName: 'Manu Augustine',
        tagline: 'Spaces Designed Around Your Life.',
        description:
          'Thoughtfully designed interiors that bring together comfort, functionality and timeless aesthetics.',
        address: {
          line1: '14/1284, Augustus Cyril Line',
          area: 'Nazareth',
          city: 'Kochi',
          state: 'Kerala',
          postalCode: '682002',
          country: 'India',
          fullAddress:
            '14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002, India.',
          googleMapsUrl:
            'https://maps.google.com/?q=14/1284,+Augustus+Cyril+Line,+Nazareth,+Kochi,+Kerala+682002',
        },
        phone: '+91 95671 32445',
        whatsapp: '+91 95671 32445',
        instagram: 'https://www.instagram.com/newleaf_interiors43/',
        domain: 'https://newleaf-interior.in/',
        businessHours: {
          weekdays: 'Monday–Saturday: 10 AM–6 PM',
          sunday: 'Sunday: Closed',
        },
      } as any;
    }

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

