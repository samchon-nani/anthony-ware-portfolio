import { loadDocs } from "@/content/docs";
import { Desktop } from "@/desktop/Desktop";

/** The page body shared by `/`, `/projects/[slug]` and the 404 page. Server component. */
export function DesktopPage({ initialProject }: { initialProject?: string }) {
  return (
    <main>
      <h1 className="sr-only">Anthony Ware</h1>
      <Desktop {...loadDocs()} initialProject={initialProject} />
    </main>
  );
}
