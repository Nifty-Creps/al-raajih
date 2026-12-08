import { HeaderPreview } from "./_HeaderPreview";
import "./_group.css";

export default function Current() {
  return (
    <main className="navbar-preview-stage">
      <HeaderPreview variant="current" tone="light" />
      <HeaderPreview variant="current" tone="dark" />
    </main>
  );
}
