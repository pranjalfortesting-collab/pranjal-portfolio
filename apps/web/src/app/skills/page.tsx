import type { Metadata } from "next";
import { SkillsClient } from "@/components/sections/SkillsClient";
import { getProjects, getSkills } from "@/lib/api";

export const metadata: Metadata = {
  title: "Skill Universe",
  description: "Interactive 3D and accessible 2D map of Pranjal Shrivastava's verified stack.",
};

export default async function SkillsPage() {
  const [skills, projects] = await Promise.all([getSkills(), getProjects()]);
  return <SkillsClient skills={skills} projects={projects} />;
}
