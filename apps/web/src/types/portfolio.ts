export interface Profile {
  id: number;
  name: string;
  headline: string;
  tagline: string;
  bio: string;
  location: string;
  availability_status: string;
  availability_note: string;
  years_experience: string;
  email: string;
  github_url: string;
  linkedin_url: string;
  youtube_url: string;
  calendar_url: string;
  resume_url: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  description: string;
  is_featured: boolean;
  is_published: boolean;
  related_project_slugs: string[];
}

export interface Experience {
  id: number;
  role: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  skills: string[];
  is_verified: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  category: string;
  domain_label: string;
  summary: string;
  problem_statement: string;
  technical_solution: string;
  tech_stack: string[];
  architecture_mermaid: string;
  features: string[];
  screenshots: { url: string; caption: string }[];
  challenges: string[];
  outcomes: string[];
  repo_url: string | null;
  live_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  is_verified: boolean;
  placeholder_note: string | null;
  sort_order: number;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content_md: string;
  category: string;
  tags: string[];
  reading_time_min: number;
  is_published: boolean;
  published_at: string;
}

export interface RecruiterMatchResult {
  role_title: string;
  matching_verified_skills: string[];
  relevant_projects: { slug: string; title: string; domain: string; summary: string }[];
  relevant_experience: { role: string; organization: string; period: string; summary: string }[];
  missing_or_unverified_skills: string[];
  suggested_interview_topics: string[];
  candidate_summary: string;
  supporting_references: { type: string; id: string; title: string }[];
  disclaimer: string;
}
