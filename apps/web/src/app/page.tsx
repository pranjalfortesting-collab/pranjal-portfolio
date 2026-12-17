import { PortfolioWorld } from "@/components/game/PortfolioWorld";
import { getExperience, getProfile, getProjects, getSkills } from "@/lib/api";

export default async function HomePage() {
  const [profile, projects, experience, skills] = await Promise.all([
    getProfile(),
    getProjects(),
    getExperience(),
    getSkills(),
  ]);

  return (
    <PortfolioWorld
      profile={profile}
      projects={projects}
      experience={experience}
      skills={skills}
    />
  );
}
