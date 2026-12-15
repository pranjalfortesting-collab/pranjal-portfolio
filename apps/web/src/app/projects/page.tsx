import type { Metadata } from "next";
import { ProjectsClient } from "@/components/sections/ProjectsClient";
import { getProjects } from "@/lib/api";

export const metadata: Metadata = {
  title: "Projects & Case Studies",
  description: "Verified Frappe, ERPNext, Python, FastAPI, AI, and MCP case studies.",
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  return <ProjectsClient projects={projects} />;
}
