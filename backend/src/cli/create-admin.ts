import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { AdminUser } from "../models/AdminUser.js";
import { hashPassword } from "../utils/crypto.js";
import {
  parseCliArgs,
  promptHidden,
  validateAdminPassword,
} from "./prompt-password.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.hasPasswordFlag) {
    console.error(
      "Error: Do not pass passwords on the command line. Run with --email <email> and enter the password when prompted."
    );
    process.exit(1);
  }

  const email = args.email?.trim().toLowerCase();
  if (!email || !EMAIL_RE.test(email)) {
    console.error(
      "Usage: npm run admin:create -- --email admin@ramodhya.com [--name \"Front Desk Manager\"]"
    );
    process.exit(1);
  }

  const name = args.name?.trim() || "Hotel Ramodhya Admin";
  const role = args.role === "Front Desk" ? "Front Desk" : "Manager";

  await connectDatabase();

  const existing = await AdminUser.findOne({ email });
  if (existing) {
    console.error(`Error: An admin account already exists for ${email}.`);
    await disconnectDatabase();
    process.exit(1);
  }

  const password = await promptHidden(`Enter password for ${email}: `);
  const strengthError = validateAdminPassword(password);
  if (strengthError) {
    console.error(`Error: ${strengthError}`);
    await disconnectDatabase();
    process.exit(1);
  }

  const confirm = await promptHidden("Confirm password: ");
  if (password !== confirm) {
    console.error("Error: Passwords do not match.");
    await disconnectDatabase();
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);
  await AdminUser.create({
    email,
    name,
    role,
    passwordHash,
    passwordChangedAt: new Date(),
  });

  console.log(`Created admin account for ${email} (${role}).`);
  await disconnectDatabase();
}

main().catch(async (err) => {
  console.error("Failed to create admin:", err);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
