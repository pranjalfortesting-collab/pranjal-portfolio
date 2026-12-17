export type ZoneId =
  | "plaza"
  | "projects"
  | "skills"
  | "experience"
  | "ailab"
  | "contact";

export interface WorldZone {
  id: ZoneId;
  title: string;
  subtitle: string;
  position: [number, number, number];
  radius: number;
  color: string;
  badge: string;
}

export const WORLD_BOUNDS = 38;

export const WORLD_ZONES: WorldZone[] = [
  {
    id: "plaza",
    title: "Spawn Plaza",
    subtitle: "About Pranjal · Applied AI & ERP Engineer",
    position: [0, 0, 0],
    radius: 5.5,
    color: "#38bdf8",
    badge: "00 // HQ",
  },
  {
    id: "projects",
    title: "Projects Pavilion",
    subtitle: "Production Systems, AI Chatbots & Integrations",
    position: [-19, 0, -16],
    radius: 6.5,
    color: "#818cf8",
    badge: "01 // PROJECTS",
  },
  {
    id: "skills",
    title: "Skills Arena",
    subtitle: "Python, FastAPI, React, Three.js & ERP",
    position: [19, 0, -16],
    radius: 6.5,
    color: "#34d399",
    badge: "02 // SKILLS",
  },
  {
    id: "experience",
    title: "Career Monument",
    subtitle: "Netlink & Oodles Engineering Timeline",
    position: [-19, 0, 16],
    radius: 6.5,
    color: "#fbbf24",
    badge: "03 // CAREER",
  },
  {
    id: "ailab",
    title: "AI Lab & Terminal",
    subtitle: "Ask AI Assistant, Interactive Terminal & Labs",
    position: [19, 0, 16],
    radius: 6.5,
    color: "#f472b6",
    badge: "04 // AI LAB",
  },
  {
    id: "contact",
    title: "Contact & Resume",
    subtitle: "Connect, Download Resume & Recruiter Match",
    position: [0, 0, 25],
    radius: 5.5,
    color: "#22d3ee",
    badge: "05 // CONNECT",
  },
];

export interface CollectibleCore {
  id: number;
  position: [number, number, number];
  label: string;
}

export const COLLECTIBLE_CORES: CollectibleCore[] = [
  { id: 1, position: [-9, 0.9, -8], label: "FastAPI Core" },
  { id: 2, position: [9, 0.9, -8], label: "React Core" },
  { id: 3, position: [-9, 0.9, 8], label: "ERP Core" },
  { id: 4, position: [9, 0.9, 8], label: "AI Agent Core" },
  { id: 5, position: [0, 0.9, -20], label: "WebGL Core" },
  { id: 6, position: [-26, 0.9, 0], label: "SQL Core" },
  { id: 7, position: [26, 0.9, 0], label: "Python Core" },
  { id: 8, position: [0, 0.9, 14], label: "MCP Core" },
];

export interface PhysicsCrate {
  id: number;
  position: [number, number, number];
  color: string;
}

export const INITIAL_CRATES: PhysicsCrate[] = [
  { id: 1, position: [-5, 0.5, -5], color: "#38bdf8" },
  { id: 2, position: [-6.2, 0.5, -4.6], color: "#818cf8" },
  { id: 3, position: [5.5, 0.5, -5.2], color: "#34d399" },
  { id: 4, position: [6.4, 0.5, 5.4], color: "#f472b6" },
  { id: 5, position: [-6.0, 0.5, 5.8], color: "#fbbf24" },
  { id: 6, position: [0, 0.5, -11], color: "#22d3ee" },
];
