import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { listRequests } from "@/lib/store";

export default async function AdminNav() {
  const open = (await listRequests()).filter((r) => !r.handled).length;
  async function signOut() {
    "use server";
    await logout();
    redirect("/login");
  }
  return (
    <nav className="admin-nav" aria-label="Admin">
      <Link href="/admin" className="admin-brand">{BRAND.name}</Link>
      <Link href="/admin">Invitations</Link>
      <Link href="/admin/requests">Requests{open > 0 && <b>{open}</b>}</Link>
      <Link href="/admin/settings">Account</Link>
      <span className="admin-spacer" />
      <a href="/" target="_blank" rel="noreferrer">View website</a>
      <form action={signOut}><button type="submit">Sign out</button></form>
    </nav>
  );
}
