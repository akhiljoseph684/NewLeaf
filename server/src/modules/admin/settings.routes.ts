import express, { Request, Response, NextFunction } from 'express';
import { Settings } from '../../modules/settings/settings.model.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

// Helper to validate individual day schedule
const isValidTime = (t: string) => typeof t === 'string' && t.trim().length > 0;

// GET website settings
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    let settings = await Settings.findOne().lean();
    if (!settings) {
      const created = await Settings.create({});
      return res.json({ success: true, data: created.toObject() });
    }

    // Migration compatibility for in-memory read
    if (settings.phone && !settings.phoneNumber) {
      (settings as any).phoneNumber = settings.phone;
    }
    if (settings.whatsapp && !settings.whatsappNumber) {
      (settings as any).whatsappNumber = settings.whatsapp;
    }
    if (settings.address && !settings.address.street && settings.address.line1) {
      (settings as any).address.street = settings.address.line1;
    }
    if (!settings.businessHours?.monday) {
      (settings as any).businessHours = {
        monday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
        tuesday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
        wednesday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
        thursday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
        friday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
        saturday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
        sunday: { isOpen: false, openingTime: '10:00 AM', closingTime: '06:00 PM' },
        weekdays: settings.businessHours?.weekdays || 'Monday–Saturday: 10 AM–6 PM',
      };
    }

    return res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
});

// PUT update website settings
router.put('/', requireRole('SUPER_ADMIN', 'ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updateData = { ...req.body };

    // Validate business hours if provided
    if (updateData.businessHours) {
      const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
      for (const day of days) {
        const schedule = updateData.businessHours[day];
        if (schedule && schedule.isOpen) {
          if (!isValidTime(schedule.openingTime) || !isValidTime(schedule.closingTime)) {
            return res.status(400).json({
              success: false,
              message: `Opening and closing times must be specified for ${day}`,
            });
          }
        }
      }
    }

    // Keep phone/phoneNumber and whatsapp/whatsappNumber synced
    if (updateData.phoneNumber) {
      updateData.phone = updateData.phoneNumber;
    } else if (updateData.phone) {
      updateData.phoneNumber = updateData.phone;
    }

    if (updateData.whatsappNumber) {
      updateData.whatsapp = updateData.whatsappNumber;
    } else if (updateData.whatsapp) {
      updateData.whatsappNumber = updateData.whatsapp;
    }

    if (updateData.address && updateData.address.line1 && !updateData.address.street) {
      updateData.address.street = updateData.address.line1;
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create(updateData);
    } else {
      Object.assign(settings, updateData);
      await settings.save();
    }
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
});

export default router;
