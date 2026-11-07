// Forgot the password? Run: npm run reset-admin -- "your new password"
import { randomBytes, scryptSync } from "crypto";
import fs from "fs";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Usage: npm run reset-admin -- "a password of at least 10 characters"');
  process.exit(1);
}
const file = "data/admin.json";
if (!fs.existsSync(file)) {
  console.error("No account yet. Log in once with the details in .env.local first.");
  process.exit(1);
}
const admin = JSON.parse(fs.readFileSync(file, "utf8"));
const salt = randomBytes(16).toString("hex");
fs.writeFileSync(file, JSON.stringify({ ...admin, salt, hash: scryptSync(password, salt, 64).toString("hex") }, null, 2));
console.log(`Password changed for ${admin.email}. All sessions were signed out.`);
