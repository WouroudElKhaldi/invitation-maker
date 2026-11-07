// Sets the page scale before the first paint, so the invitation never jumps in size.
// The page itself keeps it up to date after that (InvitationView).
const CODE = `document.documentElement.style.setProperty("--fit", String(Math.min(document.documentElement.clientWidth || 420, 520) / 420));`;

export default function FitScript() {
  return <script dangerouslySetInnerHTML={{ __html: CODE }} />;
}
