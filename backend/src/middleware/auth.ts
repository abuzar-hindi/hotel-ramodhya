import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { AdminSession, type IAdminSession } from "../models/AdminSession.js";
import { AdminUser, type IAdminUser } from "../models/AdminUser.js";
import { safeEqualStrings, sha256Hex } from "../utils/crypto.js";
import { ForbiddenError, UnauthorizedError } from "../utils/errors.js";

export interface AuthenticatedAdminRequest extends Request {
  admin?: IAdminUser;
  adminSession?: IAdminSession;
}

export function extractCookieValue(
  cookieHeader: string | undefined,
  cookieName: string
): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const eqIndex = pair.indexOf("=");
    if (eqIndex === -1) continue;
    const key = pair.slice(0, eqIndex).trim();
    if (key === cookieName) {
      const val = pair.slice(eqIndex + 1).trim();
      try {
        return decodeURIComponent(val);
      } catch {
        return val;
      }
    }
  }
  return null;
}

export function getOriginFromRequest(req: Request): string | null {
  const origin = req.header("origin");
  if (origin) return origin.replace(/\/+$/, "");
  const referer = req.header("referer");
  if (!referer) return null;
  try {
    return new URL(referer).origin.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function assertAllowedAdminOrigin(req: Request): void {
  const origin = getOriginFromRequest(req);
  if (!origin || !env.allowedAdminOrigins.includes(origin)) {
    throw new ForbiddenError("Request origin is not permitted for admin API.");
  }
}

export async function resolveActiveAdminSession(rawToken: string): Promise<{
  admin: IAdminUser;
  session: IAdminSession;
} | null> {
  if (!rawToken || rawToken.length < 16) return null;
  const tokenHash = sha256Hex(rawToken);
  const now = new Date();

  const session = await AdminSession.findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: now },
  });
  if (!session) return null;

  const admin = await AdminUser.findById(session.adminId);
  if (!admin) return null;

  if (session.createdAt < admin.passwordChangedAt) {
    return null;
  }

  return { admin, session };
}

export async function requireAdminAuth(
  req: AuthenticatedAdminRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawToken =
      req.cookies?.[env.sessionCookieName] ||
      extractCookieValue(req.headers.cookie, env.sessionCookieName);
    if (!rawToken) {
      next(new UnauthorizedError("Staff sign-in required."));
      return;
    }

    const resolved = await resolveActiveAdminSession(rawToken);
    if (!resolved) {
      next(new UnauthorizedError("Session expired or revoked. Please sign in again."));
      return;
    }

    req.admin = resolved.admin;
    req.adminSession = resolved.session;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireCsrfProtection(
  req: AuthenticatedAdminRequest,
  _res: Response,
  next: NextFunction
): void {
  try {
    assertAllowedAdminOrigin(req);

    const method = req.method.toUpperCase();
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
      next();
      return;
    }

    const session = req.adminSession;
    const headerToken = req.header("x-csrf-token");
    if (!session || !headerToken || !safeEqualStrings(headerToken, session.csrfToken)) {
      next(new ForbiddenError("Invalid or missing CSRF token."));
      return;
    }

    next();
  } catch (err) {
    next(err);
  }
}

export function setSessionCookie(
  res: Response,
  rawToken: string,
  expiresAt: Date
): void {
  res.cookie(env.sessionCookieName, rawToken, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    domain: env.cookieDomain,
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(env.sessionCookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    domain: env.cookieDomain,
    path: "/",
  });
}
