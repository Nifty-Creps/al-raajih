import { HeaderPreview } from "./_HeaderPreview";
import "./_group.css";
import "./Refined.css";

export default function Refined() {
  return (
    <main className="navbar-preview-stage">
      <HeaderPreview variant="refined" tone="light" />
      <HeaderPreview variant="refined" tone="dark" />
    </main>
  );
}
