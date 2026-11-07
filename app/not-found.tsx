import Link from "next/link";

export default function NotFound() {
  return (
    <main className="missing">
      <p lang="ar" dir="rtl">هذه الصفحة غير موجودة</p>
      <h1>This page could not be found.</h1>
      <span>The invitation may not be published yet, or the link may be wrong.</span>
      <Link href="/">Go to the home page</Link>
    </main>
  );
}
