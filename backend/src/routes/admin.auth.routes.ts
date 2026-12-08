import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import {
  assertAllowedAdminOrigin,
  clearSessionCookie,
  extractCookieValue,
  requireAdminAuth,
  requireCsrfProtection,
  setSessionCookie,
  type AuthenticatedAdminRequest,
} from "../middleware/auth.js";
import {
  forgotPasswordRateLimiter,
  loginRateLimiter,
  resetPasswordRateLimiter,
} from "../middleware/rateLimit.js";
import { AdminSession } from "../models/AdminSession.js";
import { AdminUser } from "../models/AdminUser.js";
import { PasswordResetToken } from "../models/PasswordResetToken.js";
import {
  disconnectAdminUserSockets,
  disconnectSessionSockets,
} from "../realtime/socket.js";
import {
  generateOpaqueToken,
  hashPassword,
  sha256Hex,
  verifyPassword,
} from "../utils/crypto.js";
import { sendPasswordResetEmail } from "../utils/email.js";
import {
  asyncHandler,
  BadRequestError,
  UnauthorizedError,
} from "../utils/errors.js";

const router = Router();

const DUMMY_ARGON2_HASH =
  "$argon2id$v=19$m=65536,t=3,p=1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid staff email address."),
  password: z.string().min(1, "Please enter your password.").max(200),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required.").max(200),
  newPassword: z
    .string()
    .min(10, "New password must be at least 10 characters long.")
    .max(200)
    .refine((val) => /[a-zA-Z]/.test(val) && /[0-9]/.test(val), {
      message: "New password must contain at least one letter and one number.",
    }),
  confirmPassword: z
    .string()
    .min(1, "Please confirm your new password.")
    .max(200),
}).refine((value) => value.newPassword === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "New password and confirmation do not match.",
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid staff email address."),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, "Invalid password reset link.").max(200),
  newPassword: z
    .string()
    .min(10, "New password must be at least 10 characters long.")
    .max(200)
    .refine((val) => /[a-zA-Z]/.test(val) && /[0-9]/.test(val), {
      message: "New password must contain at least one letter and one number.",
    }),
});

async function createSessionForAdmin(params: {
  adminId: string;
  userAgent?: string;
  ipAddress?: string;
}) {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = sha256Hex(rawToken);
  const csrfToken = generateOpaqueToken(24);
  const expiresAt = new Date(
    Date.now() + env.sessionTtlHours * 60 * 60 * 1000
  );

  const session = await AdminSession.create({
    adminId: params.adminId,
    tokenHash,
    csrfToken,
    expiresAt,
    revokedAt: null,
    userAgent: params.userAgent || "",
    ipAddress: params.ipAddress || "",
  });

  return { rawToken, session, expiresAt };
}

router.post(
  "/login",
  loginRateLimiter,
  asyncHandler(async (req, res) => {
    assertAllowedAdminOrigin(req);
    const { email, password } = loginSchema.parse(req.body);

    const admin = await AdminUser.findOne({ email: email.toLowerCase() });
    const passwordOk = admin
      ? await verifyPassword(admin.passwordHash, password)
      : await verifyPassword(DUMMY_ARGON2_HASH, password).then(() => false);

    if (!admin || !passwordOk) {
      throw new UnauthorizedError("Invalid email or password.");
    }

    // Rotate any existing session cookie if present
    const previousRawToken =
      req.cookies?.[env.sessionCookieName] ||
      extractCookieValue(req.headers.cookie, env.sessionCookieName);
    if (previousRawToken) {
      const prevSession = await AdminSession.findOneAndUpdate(
        { tokenHash: sha256Hex(previousRawToken), revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
      if (prevSession) {
        disconnectSessionSockets(prevSession._id.toString());
      }
    }

    const { rawToken, session, expiresAt } = await createSessionForAdmin({
      adminId: admin._id.toString(),
      userAgent: req.header("user-agent") || "",
      ipAddress: req.ip || "",
    });

    setSessionCookie(res, rawToken, expiresAt);
    res.setHeader("Cache-Control", "no-store, private");

    res.json({
      user: {
        id: admin._id.toString(),
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
      csrfToken: session.csrfToken,
    });
  })
);

router.get(
  "/session",
  requireAdminAuth,
  asyncHandler(async (req: AuthenticatedAdminRequest, res) => {
    res.setHeader("Cache-Control", "no-store, private");
    res.json({
      authenticated: true,
      user: {
        id: req.admin!._id.toString(),
        email: req.admin!.email,
        name: req.admin!.name,
        role: req.admin!.role,
      },
      csrfToken: req.adminSession!.csrfToken,
    });
  })
);

router.post(
  "/logout",
  requireAdminAuth,
  requireCsrfProtection,
  asyncHandler(async (req: AuthenticatedAdminRequest, res) => {
    const session = req.adminSession!;
    await AdminSession.updateOne(
      { _id: session._id, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    disconnectSessionSockets(session._id.toString());
    clearSessionCookie(res);
    res.json({ ok: true });
  })
);

router.post(
  "/change-password",
  requireAdminAuth,
  requireCsrfProtection,
  asyncHandler(async (req: AuthenticatedAdminRequest, res) => {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const admin = req.admin!;
    const currentSession = req.adminSession!;

    const matches = await verifyPassword(admin.passwordHash, currentPassword);
    if (!matches) {
      throw new BadRequestError("Current password is incorrect.");
    }
    if (currentPassword === newPassword) {
      throw new BadRequestError(
        "New password must be different from your current password."
      );
    }

    const now = new Date();
    admin.passwordHash = await hashPassword(newPassword);
    admin.passwordChangedAt = now;
    await admin.save();

    // Revoke all existing sessions and disconnect sockets, then issue a fresh rotated session
    await AdminSession.updateMany(
      { adminId: admin._id, revokedAt: null },
      { $set: { revokedAt: now } }
    );
    disconnectAdminUserSockets(admin._id.toString());

    const { rawToken, session, expiresAt } = await createSessionForAdmin({
      adminId: admin._id.toString(),
      userAgent: req.header("user-agent") || "",
      ipAddress: req.ip || "",
    });
    setSessionCookie(res, rawToken, expiresAt);

    res.json({
      ok: true,
      message: "Password updated and active sessions rotated.",
      csrfToken: session.csrfToken,
      previousSessionId: currentSession._id.toString(),
    });
  })
);

router.post(
  "/forgot-password",
  forgotPasswordRateLimiter,
  asyncHandler(async (req, res) => {
    assertAllowedAdminOrigin(req);
    const { email } = forgotPasswordSchema.parse(req.body);
    const genericMessage =
      "If an admin account exists for that email, a password reset link has been sent.";

    const admin = await AdminUser.findOne({ email: email.toLowerCase() });
    if (!admin) {
      res.json({ ok: true, message: genericMessage });
      return;
    }

    const now = new Date();
    await PasswordResetToken.updateMany(
      { adminId: admin._id, usedAt: null },
      { $set: { usedAt: now } }
    );

    const rawToken = generateOpaqueToken(32);
    const tokenHash = sha256Hex(rawToken);
    const expiresAt = new Date(
      Date.now() + env.passwordResetTtlMinutes * 60 * 1000
    );

    await PasswordResetToken.create({
      adminId: admin._id,
      tokenHash,
      expiresAt,
      usedAt: null,
    });

    const resetUrl = `${env.adminAppUrl}/reset-password?token=${encodeURIComponent(
      rawToken
    )}`;

    try {
      await sendPasswordResetEmail({
        to: admin.email,
        adminName: admin.name,
        resetUrl,
        expiresMinutes: env.passwordResetTtlMinutes,
      });
    } catch (err) {
      console.error("[auth] Failed to send password reset email:", err);
    }

    res.json({ ok: true, message: genericMessage });
  })
);

router.post(
  "/reset-password",
  resetPasswordRateLimiter,
  asyncHandler(async (req, res) => {
    assertAllowedAdminOrigin(req);
    const { token, newPassword } = resetPasswordSchema.parse(req.body);

    const tokenHash = sha256Hex(token);
    const now = new Date();

    const resetRecord = await PasswordResetToken.findOneAndUpdate(
      {
        tokenHash,
        usedAt: null,
        expiresAt: { $gt: now },
      },
      { $set: { usedAt: now } },
      { new: true }
    );

    if (!resetRecord) {
      throw new BadRequestError(
        "This password reset link is invalid or has expired."
      );
    }

    const admin = await AdminUser.findById(resetRecord.adminId);
    if (!admin) {
      throw new BadRequestError(
        "This password reset link is invalid or has expired."
      );
    }

    admin.passwordHash = await hashPassword(newPassword);
    admin.passwordChangedAt = now;
    await admin.save();

    // Invalidate all older reset tokens and active sessions
    await PasswordResetToken.updateMany(
      { adminId: admin._id, usedAt: null },
      { $set: { usedAt: now } }
    );
    await AdminSession.updateMany(
      { adminId: admin._id, revokedAt: null },
      { $set: { revokedAt: now } }
    );
    disconnectAdminUserSockets(admin._id.toString());
    clearSessionCookie(res);

    res.json({
      ok: true,
      message: "Password has been reset. Please sign in with your new password.",
    });
  })
);

export default router;
