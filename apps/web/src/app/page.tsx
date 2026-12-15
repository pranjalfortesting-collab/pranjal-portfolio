import { HomeClient } from "@/components/sections/HomeClient";
import { getExperience, getProfile, getProjects, getSkills } from "@/lib/api";

export default async function HomePage() {
  const [profile, projects, experience, skills] = await Promise.all([
    getProfile(),
    getProjects(),
    getExperience(),
    getSkills(),
  ]);

  return (
    <HomeClient
      profile={profile}
      projects={projects}
      experience={experience}
      skills={skills}
    />
  );
}
