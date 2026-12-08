import nodemailer from "nodemailer";
import { env } from "../config/env.js";

export function isSmtpConfigured(): boolean {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

export async function sendPasswordResetEmail(params: {
  to: string;
  adminName: string;
  resetUrl: string;
  expiresMinutes: number;
}): Promise<{ delivered: boolean }> {
  if (!isSmtpConfigured()) {
    console.warn(
      "[email] SMTP is not configured (SMTP_HOST/SMTP_USER/SMTP_PASS missing). Password reset email was not dispatched."
    );
    return { delivered: false };
  }

  const transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });

  await transporter.sendMail({
    from: env.smtp.from,
    to: params.to,
    subject: "Hotel Ramodhya Admin — Password Reset",
    text: [
      `Hello ${params.adminName},`,
      "",
      "A password reset was requested for your Hotel Ramodhya Staff Admin account.",
      `Open this link within ${params.expiresMinutes} minutes to set a new password:`,
      params.resetUrl,
      "",
      "If you did not request this change, you can ignore this message.",
    ].join("\n"),
    html: `
      <div style="font-family: sans-serif; color: #24140b; max-width: 520px; line-height: 1.5;">
        <h2 style="margin-bottom: 8px;">Hotel Ramodhya Admin Password Reset</h2>
        <p>Hello ${params.adminName},</p>
        <p>A password reset was requested for your Hotel Ramodhya Staff Admin account. This single-use link expires in ${params.expiresMinutes} minutes.</p>
        <p style="margin: 20px 0;">
          <a href="${params.resetUrl}" style="display: inline-block; background: #f56c1d; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: 600;">
            Reset Admin Password
          </a>
        </p>
        <p style="font-size: 13px; color: #75645a;">If you did not request this reset, you can safely ignore this email.</p>
      </div>
    `,
  });

  return { delivered: true };
}
