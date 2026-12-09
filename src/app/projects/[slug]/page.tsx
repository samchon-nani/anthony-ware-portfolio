import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesktopPage } from "../../DesktopPage";
import { projects } from "@/content/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  const title = `${project.name} · Anthony Ware`;
  return {
    title,
    description: project.what,
    openGraph: {
      title,
      description: project.what,
      url: `/projects/${project.slug}`,
      type: "website",
      siteName: "Anthony Ware",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!projects.some((p) => p.slug === slug)) notFound();
  return <DesktopPage initialProject={slug} />;
}
