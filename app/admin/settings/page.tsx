import { redirect } from "next/navigation";
import { getAdmin, requireAdmin, updateAccount } from "@/lib/auth";
import { listInvitations, listRequests } from "@/lib/store";
import AdminNav from "@/components/admin/AdminNav";
import PasswordInput from "@/components/admin/PasswordInput";
import { DecorArt } from "@/components/invitation/Decor";
import "@/components/admin/dashboard.css";
import "@/components/admin/admin-pages.css";

export const dynamic = "force-dynamic";

export default async function Settings({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireAdmin();
  const { error, saved } = await searchParams;
  const admin = await getAdmin();
  const [invitations, requests] = await Promise.all([listInvitations(), listRequests()]);
  const live = invitations.filter((i) => i.status === "published").length;
  async function save(form: FormData) {
    "use server";
    await requireAdmin();
    const problem = await updateAccount(String(form.get("current") ?? ""), String(form.get("email") ?? ""), String(form.get("password") ?? ""));
    redirect(problem ? `/admin/settings?error=${encodeURIComponent(problem)}` : "/admin/settings?saved=1");
  }
  return (
    <>
      <AdminNav />
      <main className="board">
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&display=swap" />
        <header className="bd-hero ap-hero">
          <DecorArt id="fa-roses-blush" className="bd-art" />
          <div className="ap-me">
            <span className="ap-avatar ap-avatar-lg" aria-hidden="true">{admin?.email.charAt(0).toUpperCase() ?? "A"}</span>
            <div>
              <h1>Account</h1>
              <p dir="ltr">Signed in as {admin?.email}</p>
            </div>
          </div>
        </header>

        <div className="ap-account">
          <form action={save} className="ap-card">
            {saved && <p className="ap-alert ok" role="status">Your account was updated.</p>}
            {error && <p className="ap-alert bad" role="alert">{error}</p>}
            <section>
              <h2>Sign-in email</h2>
              <p>The address you use on the sign-in page.</p>
              <label className="field"><span>Email</span><input name="email" type="email" defaultValue={admin?.email} required autoComplete="username" /></label>
            </section>
            <section>
              <h2>Password</h2>
              <p>Leave it empty to keep your current password. A new one needs at least 10 characters.</p>
              <label className="field"><span>New password</span><PasswordInput name="password" minLength={10} autoComplete="new-password" placeholder="Keep current password" /></label>
            </section>
            <section className="ap-confirm">
              <label className="field"><span>Current password, to confirm</span><PasswordInput name="current" required autoComplete="current-password" /></label>
              <button className="bd-new ap-save" type="submit">Save changes</button>
            </section>
          </form>

          <aside className="ap-side">
            <div className="ap-card ap-mini">
              <h2>Your studio</h2>
              <dl>
                <div><dt>Invitations</dt><dd>{invitations.length}</dd></div>
                <div><dt>Published</dt><dd>{live}</dd></div>
                <div><dt>Requests</dt><dd>{requests.length}</dd></div>
              </dl>
            </div>
            <div className="ap-card ap-mini ap-note">
              <h2>Keep a copy</h2>
              <p>Invitations, guest lists and photos are saved on this computer, in the <code>data</code> folder of the project. Copy that folder somewhere safe from time to time.</p>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
