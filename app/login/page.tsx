import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import LoginForm from "@/components/landing/LoginForm";
import SceneLoader from "@/components/landing/SceneLoader";
import "@/components/landing/landing.css";

export const metadata: Metadata = { title: `Admin sign in | ${BRAND.name}`, robots: { index: false } };

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="auth">
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri&family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,300;0,400;1,400&family=Jost:wght@300;400&display=swap" />
      <section className="auth-art" aria-hidden="true">
        <SceneLoader mode="login" />
      </section>
      <section className="auth-panel">
        <div className="auth-box">
          <Link href="/" className="auth-brand">{BRAND.name}</Link>
          <h1>Welcome back</h1>
          <p>Sign in to create and manage invitations.</p>
          <LoginForm />
          <Link href="/" className="auth-back">← Back to the website</Link>
        </div>
      </section>
    </main>
  );
}
