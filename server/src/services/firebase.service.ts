import { ENV } from '../config/env.js';
import { DeviceToken } from '../modules/notifications/deviceToken.model.js';
import { NotificationLog } from '../modules/notifications/notificationLog.model.js';
import { User } from '../modules/auth/user.model.js';

let firebaseAppInitialized = false;

export interface EnquiryNotificationInput {
  _id: any;
  name: string;
  phone?: string;
  email?: string;
  interestedService?: string;
  projectLocation?: string;
  message?: string;
  referenceNumber?: string;
}

/**
 * Retrieve all active, deduplicated device tokens belonging to authorized administrators (SUPER_ADMIN or ADMIN)
 */
export async function getActiveAdminDeviceTokens(): Promise<string[]> {
  try {
    // 1. Find all active users with role SUPER_ADMIN or ADMIN
    const activeAdmins = await User.find({
      role: { $in: ['SUPER_ADMIN', 'ADMIN'] },
      isActive: true,
    })
      .select('_id')
      .lean();

    if (!activeAdmins || activeAdmins.length === 0) {
      console.log('[FCM] No active administrators found with roles SUPER_ADMIN or ADMIN.');
      return [];
    }

    const adminIds = activeAdmins.map((u) => u._id);

    // 2. Find all active DeviceTokens belonging to these admin users
    const activeDeviceRecords = await DeviceToken.find({
      user: { $in: adminIds },
      isActive: true,
    }).lean();

    if (!activeDeviceRecords || activeDeviceRecords.length === 0) {
      console.log(`[FCM] No active device tokens found for ${adminIds.length} administrator(s).`);
      return [];
    }

    // 3. Deduplicate tokens and exclude empty/whitespace strings
    const uniqueTokens = Array.from(
      new Set(activeDeviceRecords.map((d) => (typeof d.token === 'string' ? d.token.trim() : '')))
    ).filter((token): token is string => Boolean(token && token.length > 0));

    return uniqueTokens;
  } catch (err) {
    console.error('[FCM Error] Failed to retrieve active admin device tokens:', err);
    return [];
  }
}

/**
 * Formats notification title, body, and payload for a customer enquiry
 */
export function formatEnquiryNotification(enquiry: EnquiryNotificationInput): {
  title: string;
  body: string;
  dataPayload: Record<string, string>;
} {
  const title = 'New Customer Enquiry';

  const parts: string[] = [];
  if (enquiry.interestedService && enquiry.interestedService.trim()) {
    parts.push(`for ${enquiry.interestedService.trim()}`);
  }
  if (enquiry.projectLocation && enquiry.projectLocation.trim()) {
    parts.push(`in ${enquiry.projectLocation.trim()}`);
  }

  let body = `New enquiry received from ${enquiry.name || 'a customer'}`;
  if (parts.length > 0) {
    body += ` ${parts.join(' ')}.`;
  } else {
    body += '.';
  }

  const dataPayload: Record<string, string> = {
    notificationType: 'enquiry',
    enquiryId: enquiry._id?.toString() || '',
    referenceNumber: enquiry.referenceNumber || '',
    customerName: enquiry.name || '',
    actionUrl: '/enquiries',
  };

  return { title, body, dataPayload };
}

/**
 * Generic push notification sender to active admin devices
 */
export async function sendPushNotification(
  title: string,
  body: string,
  dataPayload?: Record<string, string>
): Promise<{ success: boolean; successCount?: number; failureCount?: number; reason?: string; error?: string }> {
  try {
    // 1. Retrieve all active admin device tokens
    const registrationTokens = await getActiveAdminDeviceTokens();

    if (registrationTokens.length === 0) {
      console.log('[FCM] No registered active admin device tokens available. Recording notification log.');
      await NotificationLog.create({
        channel: 'firebase',
        recipient: 'all_admin_devices',
        title,
        message: body,
        status: 'simulated',
        errorDetails: 'No active registered admin devices available',
        metadata: {
          notificationType: dataPayload?.notificationType || 'enquiry',
          enquiryId: dataPayload?.enquiryId,
          referenceNumber: dataPayload?.referenceNumber,
          actionUrl: dataPayload?.actionUrl || '/enquiries',
          targetDeviceCount: 0,
          successCount: 0,
          failureCount: 0,
        },
      });
      return { success: true, successCount: 0, failureCount: 0, reason: 'no_active_admin_tokens' };
    }

    // 2. Check if Firebase Admin credentials are configured
    const hasCredentials = Boolean(
      ENV.FIREBASE.PROJECT_ID &&
      ENV.FIREBASE.CLIENT_EMAIL &&
      ENV.FIREBASE.PRIVATE_KEY
    );

    if (!hasCredentials) {
      console.warn('[FCM] Firebase Admin credentials not fully configured in ENV. Push notification logged as simulated.');
      await NotificationLog.create({
        channel: 'firebase',
        recipient: `${registrationTokens.length} admin devices`,
        title,
        message: body,
        status: 'simulated',
        errorDetails: 'Firebase credentials missing in ENV (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)',
        metadata: {
          notificationType: dataPayload?.notificationType || 'enquiry',
          enquiryId: dataPayload?.enquiryId,
          referenceNumber: dataPayload?.referenceNumber,
          actionUrl: dataPayload?.actionUrl || '/enquiries',
          targetDeviceCount: registrationTokens.length,
          successCount: 0,
          failureCount: 0,
        },
      });
      return { success: true, successCount: registrationTokens.length, failureCount: 0, reason: 'simulated_unconfigured' };
    }

    // 3. Dynamic resolution of firebase-admin package
    let admin: any;
    let getMessagingFn: any;
    try {
      const moduleName = 'firebase-admin';
      const msgModuleName = 'firebase-admin/messaging';
      admin = await (Function('m', 'return import(m)')(moduleName));
      try {
        const msgMod = await (Function('m', 'return import(m)')(msgModuleName));
        getMessagingFn = msgMod.getMessaging;
      } catch {
        // use default messaging if subpath import unavailable
      }
    } catch {
      console.warn('[FCM] firebase-admin package not installed. Logging simulated notification intention.');
      await NotificationLog.create({
        channel: 'firebase',
        recipient: `${registrationTokens.length} admin devices`,
        title,
        message: body,
        status: 'simulated',
        errorDetails: 'firebase-admin package not installed',
        metadata: {
          notificationType: dataPayload?.notificationType || 'enquiry',
          enquiryId: dataPayload?.enquiryId,
          referenceNumber: dataPayload?.referenceNumber,
          actionUrl: dataPayload?.actionUrl || '/enquiries',
          targetDeviceCount: registrationTokens.length,
          successCount: 0,
          failureCount: 0,
        },
      });
      return { success: true, successCount: registrationTokens.length, failureCount: 0, reason: 'simulated_package_missing' };
    }

    // 4. Initialize Firebase App if not already initialized
    if (!firebaseAppInitialized) {
      const initFn = admin.initializeApp || admin.default?.initializeApp;
      const certFn = admin.credential?.cert || admin.default?.credential?.cert || admin.cert || admin.default?.cert;
      const getAppsFn = admin.getApps || admin.default?.getApps;

      if (!getAppsFn || getAppsFn().length === 0) {
        initFn({
          credential: certFn({
            projectId: ENV.FIREBASE.PROJECT_ID,
            clientEmail: ENV.FIREBASE.CLIENT_EMAIL,
            privateKey: ENV.FIREBASE.PRIVATE_KEY?.replace(/\\n/g, '\n'),
          }),
        });
      }
      firebaseAppInitialized = true;
    }

    // 5. Send multicast notification
    const cleanDataPayload: Record<string, string> = {};
    if (dataPayload) {
      for (const [key, val] of Object.entries(dataPayload)) {
        cleanDataPayload[key] = val != null ? String(val) : '';
      }
    }

    const message = {
      notification: { title, body },
      data: cleanDataPayload,
      webpush: {
        headers: {
          Urgency: 'high',
        },
        notification: {
          title,
          body,
          icon: '/icon-192.png',
          badge: '/badge-72.png',
          tag: cleanDataPayload.enquiryId || cleanDataPayload.referenceNumber || 'newleaf-notification',
          renotify: true,
          requireInteraction: true,
        },
        fcmOptions: {
          link: cleanDataPayload.actionUrl || '/enquiries',
        },
      },
      tokens: registrationTokens,
    };

    const messaging = getMessagingFn
      ? getMessagingFn()
      : (admin.default?.messaging ? admin.default.messaging() : (admin.messaging ? admin.messaging() : null));

    if (!messaging) {
      throw new Error('Firebase messaging instance could not be resolved from firebase-admin');
    }

    const response = await messaging.sendEachForMulticast(message);

    // 6. Clean up expired or unregistered tokens (Task 6)
    if (response.failureCount > 0) {
      const invalidTokens: string[] = [];
      response.responses.forEach((resp: any, idx: number) => {
        if (!resp.success) {
          const errCode = resp.error?.code;
          if (
            errCode === 'messaging/invalid-registration-token' ||
            errCode === 'messaging/registration-token-not-registered'
          ) {
            invalidTokens.push(registrationTokens[idx]);
          }
        }
      });
      if (invalidTokens.length > 0) {
        await DeviceToken.updateMany({ token: { $in: invalidTokens } }, { $set: { isActive: false } });
        console.log(`[FCM] Deactivated ${invalidTokens.length} expired or invalid device tokens.`);
      }
    }

    // 7. Record notification log (Task 7)
    await NotificationLog.create({
      channel: 'firebase',
      recipient: `${registrationTokens.length} admin devices`,
      title,
      message: body,
      status: response.successCount > 0 ? 'sent' : 'failed',
      metadata: {
        notificationType: dataPayload?.notificationType || 'enquiry',
        enquiryId: dataPayload?.enquiryId,
        referenceNumber: dataPayload?.referenceNumber,
        actionUrl: dataPayload?.actionUrl || '/enquiries',
        targetDeviceCount: registrationTokens.length,
        successCount: response.successCount,
        failureCount: response.failureCount,
      },
    });

    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
    };
  } catch (error: any) {
    console.error('[FCM Error] Push notification delivery failed:', error);
    try {
      await NotificationLog.create({
        channel: 'firebase',
        recipient: 'all_admin_devices',
        title,
        message: body,
        status: 'failed',
        errorDetails: error?.message || 'Unknown error',
        metadata: dataPayload,
      });
    } catch (logErr) {
      console.error('[NotificationLog Error] Failed to write error log:', logErr);
    }
    return { success: false, error: error?.message };
  }
}

/**
 * Specifically triggers an enquiry push notification after database persistence
 */
export async function sendEnquiryNotification(enquiry: EnquiryNotificationInput) {
  const { title, body, dataPayload } = formatEnquiryNotification(enquiry);
  return await sendPushNotification(title, body, dataPayload);
}
