// Next replaces a child's openGraph metadata wholesale, so the root image would not reach project pages.
// Project pages share the same card as the home page.
import { projects } from "@/content/projects";

export { default, alt, size, contentType } from "../../opengraph-image";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
