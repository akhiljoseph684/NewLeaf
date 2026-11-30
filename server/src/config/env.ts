import dotenv from "dotenv";
dotenv.config();

export const ENV = {
  PORT: parseInt(process.env.PORT || "5000", 10),
  NODE_ENV: process.env.NODE_ENV || "development",
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  ADMIN_ORIGIN: process.env.ADMIN_ORIGIN || "http://localhost:3001",
  MONGODB_URI:
    process.env.MONGODB_URI || "mongodb://localhost:27017/newleaf_interiors",
  CLOUDINARY: {
    CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
    API_KEY: process.env.CLOUDINARY_API_KEY || "",
    API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
    UPLOAD_FOLDER: process.env.CLOUDINARY_UPLOAD_FOLDER || "newleaf",
  },
  SESSION_SECRET: process.env.SESSION_SECRET || "change-me",
  SESSION_NAME: process.env.SESSION_NAME || "newleaf.admin.sid",
  COOKIE_DOMAIN: process.env.COOKIE_DOMAIN || "",
  FIREBASE: {
    PROJECT_ID: process.env.FIREBASE_PROJECT_ID || "",
    CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL || "",
    PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n") || "",
  },
  WHATSAPP: {
    API_TOKEN:
      process.env.WHATSAPP_API_TOKEN || process.env.WHATSAPP_ACCESS_TOKEN || "",
    PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
    BUSINESS_ACCOUNT_ID: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || "",
    NOTIFICATION_RECIPIENT:
      process.env.WHATSAPP_NOTIFICATION_RECIPIENT ||
      process.env.WHATSAPP_RECIPIENT_PHONE ||
      "+917907722132",
    WEBHOOK_VERIFY_TOKEN:
      process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN ||
      "newleaf_webhook_secret_2026",
  },
  GOOGLE_PLACES: {
    API_KEY: process.env.GOOGLE_PLACES_API_KEY || "",
    PLACE_ID:
      process.env.GOOGLE_PLACE_ID || process.env.GOOGLE_PLACES_PLACE_ID || "",
  },
  SUPERADMIN: {
    EMAIL: process.env.SUPERADMIN_EMAIL || "admin@newleaf-interior.in",
    PASSWORD: process.env.SUPERADMIN_PASSWORD || "NewLeafAdmin2026!",
  },
};

/**
 * Validates critical environment variables upon startup.
 * In production mode, halts startup if essential secrets or endpoints are absent.
 */
export function validateEnv(): void {
  const isProduction = ENV.NODE_ENV === "production";
  const missingCritical: string[] = [];
  const missingOptional: string[] = [];

  // Critical variables required for baseline database and authentication operation
  if (!process.env.MONGODB_URI) {
    if (isProduction) missingCritical.push("MONGODB_URI");
    else
      missingOptional.push(
        "MONGODB_URI (falling back to mongodb://localhost:27017/newleaf_interiors)",
      );
  }

  if (
    !process.env.SESSION_SECRET ||
    process.env.SESSION_SECRET === "change-me"
  ) {
    if (isProduction) missingCritical.push("SESSION_SECRET");
    else
      missingOptional.push("SESSION_SECRET (using default development secret)");
  }

  // Cloudinary credentials required for media upload features
  if (!ENV.CLOUDINARY.CLOUD_NAME) missingOptional.push("CLOUDINARY_CLOUD_NAME");
  if (!ENV.CLOUDINARY.API_KEY) missingOptional.push("CLOUDINARY_API_KEY");
  if (!ENV.CLOUDINARY.API_SECRET) missingOptional.push("CLOUDINARY_API_SECRET");

  // Third party optional integrations
  if (!ENV.WHATSAPP.API_TOKEN || !ENV.WHATSAPP.PHONE_NUMBER_ID) {
    missingOptional.push(
      "WHATSAPP_API_TOKEN / WHATSAPP_ACCESS_TOKEN (notifications will be logged to database)",
    );
  }
  if (!ENV.GOOGLE_PLACES.API_KEY || !ENV.GOOGLE_PLACES.PLACE_ID) {
    missingOptional.push(
      "GOOGLE_PLACES_API_KEY / GOOGLE_PLACE_ID (Google reviews will use local fallback structure)",
    );
  }

  if (missingOptional.length > 0) {
    console.log(
      `[Config Notice] Optional integrations unconfigured or using defaults:`,
    );
    missingOptional.forEach((v) => console.log(`  - ${v}`));
  }

  if (isProduction && missingCritical.length > 0) {
    console.error(
      `[Fatal Startup Error] Required production environment variables are missing:`,
    );
    missingCritical.forEach((v) => console.error(`  - ${v}`));
    throw new Error(
      `Production startup aborted due to missing critical variables: ${missingCritical.join(", ")}`,
    );
  }
}
