import { redirect } from "next/navigation";
import { getAdmin, requireAdmin, updateAccount } from "@/lib/auth";
import AdminNav from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function Settings({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireAdmin();
  const { error, saved } = await searchParams;
  const admin = await getAdmin();
  async function save(form: FormData) {
    "use server";
    await requireAdmin();
    const problem = await updateAccount(String(form.get("current") ?? ""), String(form.get("email") ?? ""), String(form.get("password") ?? ""));
    redirect(problem ? `/admin/settings?error=${encodeURIComponent(problem)}` : "/admin/settings?saved=1");
  }
  return (
    <>
      <AdminNav />
      <main className="dash narrow">
        <header><h1>Account</h1></header>
        <form action={save} className="account-form">
          <label className="field"><span>Email</span><input name="email" type="email" defaultValue={admin?.email} required autoComplete="username" /></label>
          <label className="field"><span>New password (leave empty to keep it)</span><input name="password" type="password" minLength={10} autoComplete="new-password" /></label>
          <label className="field"><span>Current password</span><input name="current" type="password" required autoComplete="current-password" /></label>
          {error && <p className="error" role="alert">{error}</p>}
          {saved && <p className="saved-note" role="status">Your account was updated.</p>}
          <button className="primary" type="submit">Save changes</button>
        </form>
      </main>
    </>
  );
}
