import { ENV } from "../config/env.js";
import { NotificationLog } from "../modules/notifications/notificationLog.model.js";

export interface WhatsAppNotificationPayload {
  name: string;
  phone: string;
  interestedService?: string;
  projectLocation: string;
  message: string;
  referenceNumber: string;
}

export async function sendWhatsAppEnquiryNotification(
  data: WhatsAppNotificationPayload,
) {
  const recipient = ENV.WHATSAPP.NOTIFICATION_RECIPIENT || "+919544810427";
  const cleanRecipient = recipient.replace(/[^0-9]/g, "");

  const textBody = `🌿 *New Leaf Interiors — New Enquiry Alert*

*Reference:* #${data.referenceNumber}
*Client:* ${data.name}
*Phone:* ${data.phone}
*Location:* ${data.projectLocation}
*Service:* ${data.interestedService || "General Consultation"}

*Client Message:*
"${data.message}"

_Sent automatically from New Leaf Cloud Platform_`;

  if (!ENV.WHATSAPP.API_TOKEN || !ENV.WHATSAPP.PHONE_NUMBER_ID) {
    console.warn(
      "[WhatsApp] Meta WhatsApp Cloud API credentials missing. Logging notification.",
    );
    await NotificationLog.create({
      channel: "whatsapp",
      recipient: cleanRecipient,
      title: `Enquiry #${data.referenceNumber}`,
      message: textBody,
      status: "simulated",
      errorDetails:
        "WhatsApp credentials missing (WHATSAPP_API_TOKEN, WHATSAPP_PHONE_NUMBER_ID)",
      metadata: data,
    });
    return { success: false, reason: "unconfigured" };
  }

  try {
    const url = `https://graph.facebook.com/v19.0/${ENV.WHATSAPP.PHONE_NUMBER_ID}/messages`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ENV.WHATSAPP.API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: cleanRecipient,
        type: "text",
        text: {
          preview_url: false,
          body: textBody,
        },
      }),
    });

    const resJson: any = await response.json();

    if (!response.ok) {
      throw new Error(resJson?.error?.message || `HTTP ${response.status}`);
    }

    await NotificationLog.create({
      channel: "whatsapp",
      recipient: cleanRecipient,
      title: `Enquiry #${data.referenceNumber}`,
      message: textBody,
      status: "sent",
      metadata: resJson,
    });

    console.log(
      `[WhatsApp] Notification sent for enquiry #${data.referenceNumber} to ${cleanRecipient}`,
    );
    return { success: true, data: resJson };
  } catch (error: any) {
    console.error("[WhatsApp Error] Failed to send WhatsApp message:", error);
    await NotificationLog.create({
      channel: "whatsapp",
      recipient: cleanRecipient,
      title: `Enquiry #${data.referenceNumber}`,
      message: textBody,
      status: "failed",
      errorDetails: error?.message || "Unknown error",
      metadata: data,
    });
    return { success: false, error: error?.message };
  }
}
