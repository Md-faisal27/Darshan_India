/**
 * Sets or rotates a password for an existing Admin or Editor account
 * in MongoDB (when MONGODB_URI is set) or the local JSON store (.data/wayvoice.json).
 *
 * Usage:
 *   npm run admin:set-password -- <admin|editor> <email> <new-password>
 *   npm run admin:set-password -- admin admin@darshan.app "YourStrongPass123!"
 *
 * Omit <new-password> to generate a strong random password and print it once.
 */
import "../lib/env";
import crypto from "node:crypto";
import { mutateDb } from "@/lib/store";
import { connectMongo, disconnectMongo, isMongoConfigured } from "./mongo";
import { UserModel } from "../models";
import { hashPassword } from "../lib/passwords";

async function main() {
  const [, , roleArg, emailArg, passwordArg] = process.argv;
  if (roleArg !== "admin" && roleArg !== "editor") {
    console.error("Usage: npm run admin:set-password -- <admin|editor> <email> [password]");
    process.exit(1);
  }
  const email = (emailArg || `${roleArg}@darshan.app`).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("Invalid email address.");
    process.exit(1);
  }

  const generated = !passwordArg;
  const plainPassword =
    passwordArg || `Darshan-${crypto.randomBytes(9).toString("base64url")}`;
  if (plainPassword.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  const targetId = roleArg === "admin" ? "usr_admin" : "usr_editor";
  const displayName = roleArg === "admin" ? "Darshan Admin" : "Priya Sharma (Editor)";
  const passwordHash = hashPassword(plainPassword);

  if (isMongoConfigured()) {
    await connectMongo();
    const res = await UserModel.updateOne(
      { id: targetId },
      {
        $set: {
          email,
          display_name: displayName,
          role: roleArg,
          auth_provider: "email",
          password_hash: passwordHash,
        },
        $inc: { token_version: 1 },
      }
    );
    await disconnectMongo();
    if (res.matchedCount === 0) {
      console.error(`Staff user "${targetId}" not found. Run npm run db:seed first.`);
      process.exit(1);
    }
    console.log(`[MongoDB] Updated ${roleArg} credentials for ${email} (old sessions revoked).`);
  } else {
    const found = mutateDb((draft) => {
      const user = draft.users.find((u) => u.id === targetId);
      if (!user) return false;
      user.email = email;
      user.display_name = displayName;
      user.role = roleArg;
      user.auth_provider = "email";
      user.password_hash = passwordHash;
      user.token_version = (user.token_version ?? 0) + 1;
      return true;
    });
    if (!found) {
      console.error(`Staff user "${targetId}" not found in .data/wayvoice.json.`);
      process.exit(1);
    }
    console.log(`[JSON store] Updated ${roleArg} credentials for ${email} (old sessions revoked).`);
  }

  if (generated) {
    console.log(`Generated password (store safely, shown once): ${plainPassword}`);
  }
}

main().catch((err) => {
  console.error("Failed to update staff password:", err instanceof Error ? err.message : err);
  process.exit(1);
});
