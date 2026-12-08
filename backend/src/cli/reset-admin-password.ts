import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { AdminSession } from "../models/AdminSession.js";
import { AdminUser } from "../models/AdminUser.js";
import { PasswordResetToken } from "../models/PasswordResetToken.js";
import { hashPassword } from "../utils/crypto.js";
import {
  parseCliArgs,
  promptHidden,
  validateAdminPassword,
} from "./prompt-password.js";

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.hasPasswordFlag) {
    console.error(
      "Error: Do not pass passwords on the command line. Run with --email <email> and enter the new password when prompted."
    );
    process.exit(1);
  }

  const email = args.email?.trim().toLowerCase();
  if (!email) {
    console.error(
      "Usage: npm run admin:reset-password -- --email admin@ramodhya.com"
    );
    process.exit(1);
  }

  await connectDatabase();

  const admin = await AdminUser.findOne({ email });
  if (!admin) {
    console.error(`Error: No admin account found for ${email}.`);
    await disconnectDatabase();
    process.exit(1);
  }

  const password = await promptHidden(`Enter new password for ${email}: `);
  const strengthError = validateAdminPassword(password);
  if (strengthError) {
    console.error(`Error: ${strengthError}`);
    await disconnectDatabase();
    process.exit(1);
  }

  const confirm = await promptHidden("Confirm new password: ");
  if (password !== confirm) {
    console.error("Error: Passwords do not match.");
    await disconnectDatabase();
    process.exit(1);
  }

  const now = new Date();
  admin.passwordHash = await hashPassword(password);
  admin.passwordChangedAt = now;
  await admin.save();

  const sessionRes = await AdminSession.updateMany(
    { adminId: admin._id, revokedAt: null },
    { $set: { revokedAt: now } }
  );
  await PasswordResetToken.updateMany(
    { adminId: admin._id, usedAt: null },
    { $set: { usedAt: now } }
  );

  console.log(
    `Password updated for ${email}. Revoked ${sessionRes.modifiedCount} active session(s).`
  );
  await disconnectDatabase();
}

main().catch(async (err) => {
  console.error("Failed to reset admin password:", err);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
