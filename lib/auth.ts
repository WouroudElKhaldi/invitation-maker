import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { promisify } from "util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "admin_session";
const FILE = path.join(process.cwd(), "data", "admin.json");
const scrypt = promisify(scryptCb) as (password: string, salt: string, length: number) => Promise<Buffer>;

type Admin = { email: string; salt: string; hash: string };

async function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  return { salt, hash: (await scrypt(password, salt, 64)).toString("hex") };
}

async function saveAdmin(admin: Admin) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(admin, null, 2));
}

// The first run creates the account from .env.local. After that only the hash is used.
export async function getAdmin(): Promise<Admin | null> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) return null;
    const admin = { email, ...(await hashPassword(password)) };
    await saveAdmin(admin);
    return admin;
  }
}

const sign = (exp: number, admin: Admin) =>
  createHmac("sha256", process.env.SESSION_SECRET ?? "").update(`${exp}:${admin.email}:${admin.hash}`).digest("hex");

const equal = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

async function startSession(admin: Admin, remember: boolean) {
  const age = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 12;
  const exp = Date.now() + age * 1000;
  (await cookies()).set(COOKIE, `${exp}.${sign(exp, admin)}`, {
    httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production",
    ...(remember ? { maxAge: age } : {}),
  });
}

export async function isAdmin() {
  if (!process.env.SESSION_SECRET) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [expText, signature] = value.split(".");
  const exp = Number(expText);
  if (!exp || exp < Date.now() || !signature) return false;
  const admin = await getAdmin();
  return !!admin && equal(signature, sign(exp, admin));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/login");
}

async function passwordMatches(admin: Admin, password: string) {
  const { hash } = await hashPassword(password, admin.salt);
  return equal(hash, admin.hash);
}

export async function login(email: string, password: string, remember: boolean) {
  const admin = await getAdmin();
  if (!admin || !process.env.SESSION_SECRET) return false;
  const passwordOk = await passwordMatches(admin, password);
  if (!passwordOk || email.trim().toLowerCase() !== admin.email) return false;
  await startSession(admin, remember);
  return true;
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}

export async function updateAccount(current: string, email: string, password: string) {
  const admin = await getAdmin();
  if (!admin || !(await passwordMatches(admin, current))) return "Your current password is not correct.";
  const nextEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) return "Enter a valid email address.";
  if (password && password.length < 10) return "The new password needs at least 10 characters.";
  const next = { ...admin, email: nextEmail, ...(password ? await hashPassword(password) : {}) };
  await saveAdmin(next);
  await startSession(next, false);
  return "";
}
