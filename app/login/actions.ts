"use server";
import { redirect } from "next/navigation";
import { login } from "@/lib/auth";
import { blockedFor, clear, clientIp, hit } from "@/lib/limit";

const MAX_TRIES = 5;

export async function signIn(_: string, form: FormData) {
  const key = `login:${await clientIp()}`;
  const wait = blockedFor(key, MAX_TRIES);
  if (wait) return `Too many attempts. Try again in ${wait} minute${wait === 1 ? "" : "s"}.`;
  const ok = await login(String(form.get("email") ?? ""), String(form.get("password") ?? ""), form.get("remember") === "on");
  if (!ok) {
    hit(key, 15);
    return "That email or password is not correct.";
  }
  clear(key);
  redirect("/admin");
}
