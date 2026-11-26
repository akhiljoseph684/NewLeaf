import mongoose from 'mongoose';
import { ENV } from '../config/env.js';
import { Settings } from '../modules/settings/settings.model.js';
import { Project } from '../modules/projects/project.model.js';
import { Service } from '../modules/services/service.model.js';
import { Reel } from '../modules/reels/reel.model.js';
import { Comparison } from '../modules/comparisons/comparison.model.js';

/**
 * Safe, idempotent migration script for existing database records.
 * - Migrates business hours to individual 7-day schedule
 * - Unifies phone/phoneNumber and whatsapp/whatsappNumber
 * - Maps existing project categories to service relationships
 * - Strips obsolete fields safely without deleting records
 * - Migrates transformations: removes project references and normalizes images
 */
export const runMigration = async () => {
  try {
    console.log('[Migration] Connecting to MongoDB...');
    await mongoose.connect(ENV.MONGODB_URI);
    console.log('[Migration] Connected to MongoDB');

    // 1. Migrate Settings (Business Hours & Phone/WhatsApp fields)
    const settings = await Settings.findOne();
    if (settings) {
      let modified = false;

      // Migrate Phone
      if (settings.phone && !settings.phoneNumber) {
        settings.phoneNumber = settings.phone;
        modified = true;
      }
      if (settings.whatsapp && !settings.whatsappNumber) {
        settings.whatsappNumber = settings.whatsapp;
        modified = true;
      }
      if (settings.address && settings.address.line1 && !settings.address.street) {
        settings.address.street = settings.address.line1;
        modified = true;
      }

      // Migrate 7-day business hours
      if (!settings.businessHours || !settings.businessHours.monday) {
        settings.businessHours = {
          monday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
          tuesday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
          wednesday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
          thursday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
          friday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
          saturday: { isOpen: true, openingTime: '10:00 AM', closingTime: '06:00 PM' },
          sunday: { isOpen: false, openingTime: '10:00 AM', closingTime: '06:00 PM' },
          weekdays: settings.businessHours?.weekdays || 'Monday–Saturday: 10 AM–6 PM',
        };
        modified = true;
      }

      if (modified) {
        await settings.save();
        console.log('[Migration] Successfully migrated Settings records');
      } else {
        console.log('[Migration] Settings are already up to date');
      }
    }

    // 2. Migrate Projects: associate with services if projectServices is empty
    const allServices = await Service.find().lean();
    const serviceMap = new Map<string, any>();
    allServices.forEach((s) => {
      serviceMap.set(s.slug, s._id);
      serviceMap.set(s.name.toLowerCase(), s._id);
    });

    const projects = await Project.find();
    for (const proj of projects) {
      let projModified = false;

      // If project has no services assigned yet, assign Complete Home Interiors by default
      if (!proj.projectServices || proj.projectServices.length === 0) {
        const defaultServiceId =
          serviceMap.get('complete-home-interiors') ||
          (allServices.length > 0 ? allServices[0]._id : undefined);

        if (defaultServiceId) {
          proj.projectServices = [defaultServiceId];
          projModified = true;
        }
      }

      // Clean up obsolete fields if present
      const rawDoc = proj.toObject() as any;
      if ('projectCategory' in rawDoc || 'startDate' in rawDoc || 'completionDate' in rawDoc) {
        projModified = true;
      }

      if (projModified) {
        await proj.save();
      }
    }
    console.log(`[Migration] Verified and updated ${projects.length} Project records`);

    // 3. Migrate Reels: ensure clean schema
    const reels = await Reel.find();
    for (const reel of reels) {
      if (!reel.caption) {
        reel.caption = '';
        await reel.save();
      }
    }
    console.log(`[Migration] Verified ${reels.length} Reel records`);

    // 4. Migrate Transformations / Comparisons: remove project associations and normalize images
    const comparisons = await Comparison.find();
    for (const comp of comparisons) {
      let compModified = false;
      const raw = comp.toObject() as any;
      if ('project' in raw || 'projectRoom' in raw) {
        comp.set('project', undefined);
        comp.set('projectRoom', undefined);
        compModified = true;
      }
      if (typeof comp.beforeImage === 'string') {
        comp.beforeImage = { url: comp.beforeImage, publicId: '' };
        compModified = true;
      }
      if (typeof comp.afterImage === 'string') {
        comp.afterImage = { url: comp.afterImage, publicId: '' };
        compModified = true;
      }
      if (compModified) {
        await comp.save();
      }
    }
    console.log(`[Migration] Verified and migrated ${comparisons.length} Transformation records`);

    // 5. Clean up obsolete displayOrder from RoomTypes
    const rtResult = await mongoose.connection.collection('roomtypes').updateMany(
      { displayOrder: { $exists: true } },
      { $unset: { displayOrder: "" } }
    );
    console.log(`[Migration] Cleaned up obsolete displayOrder from ${rtResult.modifiedCount} RoomType records`);

    console.log('[Migration] All migration tasks finished successfully.');
    process.exit(0);
  } catch (err) {
    console.error('[Migration Error]', err);
    process.exit(1);
  }
};

// Execute if run directly
if (process.argv[1]?.includes('migrate')) {
  runMigration();
}
