import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

function parseOriginList(raw: string | undefined, defaults: string[]): string[] {
  if (!raw || !raw.trim()) return defaults;
  return raw
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

const nodeEnv = process.env.NODE_ENV || "development";
const isProduction = nodeEnv === "production";

function parseSameSite(raw: string | undefined): "lax" | "strict" | "none" {
  const val = raw?.trim().toLowerCase();
  if (val === "strict" || val === "none" || val === "lax") return val;
  return "lax";
}

export const env = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT || 4000),
  trustProxy: process.env.TRUST_PROXY === "true",
  mongoUri:
    process.env.MONGODB_URI?.trim() ||
    "mongodb://127.0.0.1:27018/hotel_ramodhya?replicaSet=rs0",
  allowedAdminOrigins: parseOriginList(process.env.ALLOWED_ADMIN_ORIGINS, [
    "http://localhost:3001",
    "http://localhost:3002",
  ]),
  allowedPublicOrigins: parseOriginList(process.env.ALLOWED_PUBLIC_ORIGINS, [
    "http://localhost:3000",
  ]),
  adminAppUrl: (
    process.env.ADMIN_APP_URL?.trim() || "http://localhost:3001"
  ).replace(/\/+$/, ""),
  sessionCookieName:
    process.env.SESSION_COOKIE_NAME?.trim() || "ramodhya_admin_sid",
  sessionTtlHours: Math.max(1, Number(process.env.SESSION_TTL_HOURS || 12)),
  cookieSecure:
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === "true"
      : isProduction,
  cookieSameSite: parseSameSite(process.env.COOKIE_SAME_SITE),
  cookieDomain: process.env.COOKIE_DOMAIN?.trim() || undefined,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim() || "",
    apiKey: process.env.CLOUDINARY_API_KEY?.trim() || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET?.trim() || "",
    folder: process.env.CLOUDINARY_FOLDER?.trim() || "hotel-ramodhya",
  },
  smtp: {
    host: process.env.SMTP_HOST?.trim() || "",
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER?.trim() || "",
    pass: process.env.SMTP_PASS?.trim() || "",
    from:
      process.env.SMTP_FROM?.trim() ||
      "Hotel Ramodhya Admin <no-reply@ramodhya.com>",
  },
  passwordResetTtlMinutes: Math.max(
    5,
    Number(process.env.PASSWORD_RESET_TTL_MINUTES || 20)
  ),
};
