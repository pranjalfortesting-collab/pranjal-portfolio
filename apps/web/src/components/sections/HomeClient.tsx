"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  FlaskConical,
  FolderGit2,
  GitBranch,
  Layers,
  Mail,
  Sparkles,
  Terminal as TerminalIcon,
  User,
} from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { HeroSceneWrapper } from "@/components/three/HeroSceneWrapper";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { API_BASE } from "@/lib/api";
import type { Experience, Profile, Project, Skill } from "@/types/portfolio";

gsap.registerPlugin(ScrollTrigger);

const SDLC_STEPS = [
  { code: "01", title: "Discovery", desc: "Understanding client requirements, business problems, and objectives." },
  { code: "02", title: "Analysis", desc: "Analyzing requirements and defining technical solutions." },
  { code: "03", title: "Architecture", desc: "Planning application structure, database models, and technical components." },
  { code: "04", title: "Development", desc: "Building frontend interfaces, backend functionality, APIs, and database operations." },
  { code: "05", title: "Testing", desc: "Debugging, validating features, and improving application reliability." },
  { code: "06", title: "Implementation", desc: "Preparing the application for real-world usage." },
  { code: "07", title: "Deployment", desc: "Deploying and delivering software solutions." },
  { code: "08", title: "Maintenance", desc: "Handling feedback, improvements, and ongoing technical support." },
];

const NETLINK_RESPONSIBILITIES = [
  "Client requirement gathering and communication",
  "Understanding business requirements and translating them into technical solutions",
  "Requirement analysis and implementation planning",
  "Backend development and application logic",
  "Frontend development and application functionality",
  "Database management and data operations",
  "Developing application features based on business requirements",
  "Debugging and resolving technical issues",
  "Testing and improving application functionality",
  "Collaborating with stakeholders and project teams",
  "Implementing client feedback and requested enhancements",
  "Supporting application implementation and deployment",
  "Contributing across the complete software development lifecycle",
];

const CAREER_TIMELINE = [
  {
    stage: "Enterprise Software Engineering · Netlink",
    tag: "Professional Experience",
    detail:
      "Software Engineer contributing to government-sector enterprise software solutions across requirement analysis, backend/frontend development, MariaDB/SQL operations, testing, and deployment.",
  },
  {
    stage: "Software Engineer · Oodles",
    tag: "Separate Employment Entry · Editable",
    detail:
      "Included as a distinct career milestone following Netlink. Specific Oodles project details, client work, and AI/ML technologies are kept editable until verified.",
  },
  {
    stage: "Full-Stack Engineering · React & Mobile Exploration",
    tag: "Frontend & Mobile",
    detail:
      "Built component-based React.js web applications and explored React Native, Redux, Firebase, and NoSQL architectures.",
  },
  {
    stage: "Backend Engineering · Python, FastAPI & Performance",
    tag: "Learning & Development",
    detail:
      "Developing RESTful APIs with FastAPI, Pydantic validation, JWT authentication, async endpoints, and exploring monitoring & load testing (Prometheus, Grafana, Locust, Docker).",
  },
  {
    stage: "AI / ML, RAG, n8n & MCP Systems",
    tag: "Hands-on Projects & Experimentation",
    detail:
      "Building RAG knowledge pipelines, n8n workflow automations, Streamable HTTP MCP servers, an open-source Grok bot, local alternatives to paid tools, and experimenting with PyTorch, Diffusers, Stable Video Diffusion, and Hugging Face Spaces.",
  },
];

function getSkillLevelBadge(description: string) {
  if (description.startsWith("Hands-on Experience")) {
    return { label: "Experience", cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" };
  }
  if (description.startsWith("Experimentation")) {
    return { label: "Experimentation", cls: "border-sky-500/30 bg-sky-500/10 text-sky-400" };
  }
  return { label: "Learning", cls: "border-amber-500/30 bg-amber-500/10 text-amber-400" };
}

export function HomeClient({
  profile,
  projects,
  experience,
  skills,
}: {
  profile: Profile;
  projects: Project[];
  experience: Experience[];
  skills: Skill[];
}) {
  const { reducedMotion } = useTheme();
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const timelineFillRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [autoRunning, setAutoRunning] = useState(false);

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    company: "",
    inquiry_type: "opportunity",
    message: "",
  });
  const [contactStatus, setContactStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>(".surface-card");
    const onMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement)?.closest(".surface-card") as HTMLElement | null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      target.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      void cards;
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
      }
      if (timelineFillRef.current) {
        gsap.fromTo(
          timelineFillRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "#journey",
              start: "top 75%",
              end: "bottom 70%",
              scrub: true,
            },
          }
        );
      }
      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          }
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const runSdlcPipeline = () => {
    if (autoRunning) return;
    setAutoRunning(true);
    setActiveStep(0);
    SDLC_STEPS.forEach((_, idx) => {
      setTimeout(() => {
        setActiveStep(idx);
        if (idx === SDLC_STEPS.length - 1) setAutoRunning(false);
      }, idx * 420);
    });
  };

  const submitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactStatus("sending");
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      if (!res.ok) throw new Error("Failed");
      setContactStatus("sent");
      setContactForm({ name: "", email: "", company: "", inquiry_type: "opportunity", message: "" });
    } catch {
      setContactStatus("error");
    }
  };

  const skillsByCategory = skills.reduce<Record<string, Skill[]>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {});

  return (
    <div ref={rootRef} className="architectural-grid relative">
      {/* Scroll Progress Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
        <div
          ref={progressRef}
          className="h-full origin-left scale-x-0 bg-gradient-to-r from-[var(--accent)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)]"
        />
      </div>
      {/* 2. HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pt-18">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1.5 font-mono text-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-[var(--fg)]">{profile.headline}</span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Building Software. Engineering Solutions.{" "}
              <span className="text-[var(--accent)]">Exploring AI.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
              {profile.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <MagneticButton href="#projects" variant="primary">
                Explore My Work <ArrowRight className="h-4 w-4" />
              </MagneticButton>
              <MagneticButton href="#contact" variant="secondary">
                Get In Touch
              </MagneticButton>
              <MagneticButton href={profile.resume_url} variant="ghost" download>
                <Download className="h-4 w-4" /> Resume
              </MagneticButton>
            </div>

            {/* Profile Image Placeholder Card */}
            <div className="surface-card mt-8 flex items-center gap-4 rounded-2xl p-4">
              <div
                aria-label="Profile image placeholder"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]"
              >
                <User className="h-6 w-6" />
              </div>
              <div>
                <div className="font-display text-sm font-semibold">{profile.name}</div>
                <div className="font-mono text-xs text-[var(--fg-muted)]">
                  Software Engineer · Full-Cycle SDLC · Backend & AI Exploration
                </div>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <HeroSceneWrapper />
          </div>
        </div>
      </section>

      {/* PROMINENT PAGE DISCOVERY STRIP */}
      <section className="border-t border-[var(--border)] bg-[var(--bg-elevated)]/60 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              Interactive Portfolio Pages · Click any card to open
            </p>
            <span className="font-mono text-[11px] text-[var(--fg-muted)]">
              7 dedicated experiences
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { href: "/projects", title: "Projects & Case Studies", desc: "Detailed breakdown of all 6 projects", icon: FolderGit2 },
              { href: "/skills", title: "3D Skill Universe", desc: "Interactive 3D & 2D map of verified tech", icon: Cpu },
              { href: "/ai", title: "Ask Pranjal AI", desc: "Chat with my verified experience & resume", icon: Sparkles },
              { href: "/recruiter", title: "Recruiter JD Matcher", desc: "Paste a job description to check alignment", icon: Briefcase },
              { href: "/terminal", title: "Developer Terminal", desc: "Interactive CLI with simulated commands", icon: TerminalIcon },
              { href: "/labs", title: "Engineering Labs", desc: "Live REST API, RAG search & MCP explorer", icon: FlaskConical },
              { href: "/blog", title: "Technical Blog", desc: "Engineering notes on SDLC & Generative AI", icon: BookOpen },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="surface-card group flex items-start gap-3 rounded-xl p-3.5 transition-all hover:border-[var(--accent)]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-fg)] transition-colors">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display text-sm font-semibold">{item.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--fg-muted)]">{item.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. PROFESSIONAL INTRODUCTION (ABOUT ME) */}
      <section id="about" className="reveal-section border-t border-[var(--border)] py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              01 / About Me
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Full-cycle engineering grounded in real-world delivery.
            </h2>
          </div>
          <div className="surface-card rounded-2xl p-6 lg:col-span-7">
            <p className="text-base leading-relaxed text-[var(--fg)]">{profile.bio}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3 font-mono text-xs">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="text-[var(--accent)]">Enterprise SDLC</div>
                <div className="mt-1 text-[var(--fg-muted)]">Requirements to delivery</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="text-[var(--accent)]">Backend & Web</div>
                <div className="mt-1 text-[var(--fg-muted)]">Python, FastAPI, React, SQL</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="text-[var(--accent)]">AI Exploration</div>
                <div className="mt-1 text-[var(--fg-muted)]">PyTorch, Diffusers & Spaces</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TECHNICAL EXPERTISE */}
      <section id="skills" className="reveal-section border-t border-[var(--border)] bg-[var(--bg)]/80 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                02 / Technical Expertise
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Skills organized by experience & exploration.
              </h2>
            </div>
            <Link href="/skills" className="font-mono text-xs text-[var(--accent)] hover:underline">
              Open 3D Skill Universe →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(skillsByCategory).map(([category, items]) => (
              <div key={category} className="surface-card rounded-2xl p-6">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                  {category}
                </h3>
                <div className="mt-4 space-y-2.5">
                  {items.map((sk) => {
                    const badge = getSkillLevelBadge(sk.description);
                    return (
                      <div
                        key={sk.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                      >
                        <span className="text-sm font-medium">{sk.name}</span>
                        <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PROFESSIONAL EXPERIENCE (NETLINK & OODLES) */}
      <section id="experience" className="reveal-section border-t border-[var(--border)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            03 / Professional Experience
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Software Engineer — Netlink &amp; Oodles
          </h2>
          <p className="mt-2 font-mono text-xs text-[var(--fg-muted)]">
            Full-Cycle Enterprise Software Development · Government Projects &amp; Modern Engineering
          </p>

          <div className="surface-card mt-8 rounded-2xl p-6 sm:p-8">
            <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
              {experience[0]?.summary ||
                "Worked as a Software Engineer at Netlink, contributing to the development and delivery of enterprise-level software solutions for government-sector clients across the complete software development lifecycle."}
            </p>

            {/* Full-cycle workflow bar */}
            <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-[11px]">
              {[
                "Client Requirements",
                "Requirement Analysis",
                "Architecture & Planning",
                "Development",
                "Testing",
                "Implementation",
                "Deployment",
                "Client Delivery",
              ].map((step, i, arr) => (
                <React.Fragment key={step}>
                  <span className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--fg)]">
                    {step}
                  </span>
                  {i < arr.length - 1 && <span className="text-[var(--accent)]">→</span>}
                </React.Fragment>
              ))}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {NETLINK_RESPONSIBILITIES.map((resp) => (
                <div key={resp} className="flex items-start gap-2 text-xs text-[var(--fg-muted)]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                  <span>{resp}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-5">
              <span className="font-mono text-xs text-[var(--fg-muted)]">Stack:</span>
              {["Python", "JavaScript", "Frappe Framework", "MariaDB", "SQL"].map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono text-xs"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {experience[1] && (
            <div className="surface-card mt-6 rounded-2xl border-dashed p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold">
                  {experience[1].role} — Oodles
                </h3>
                <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-0.5 font-mono text-[11px] text-amber-400">
                  {experience[1].period}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                {experience[1].summary}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 6. FEATURED PROJECTS */}
      <section id="projects" className="reveal-section border-t border-[var(--border)] bg-[var(--bg)]/80 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                04 / Projects & Explorations
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Selected Engineering & AI Work
              </h2>
            </div>
            <Link href="/projects" className="font-mono text-xs text-[var(--accent)] hover:underline">
              Filter all projects →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 12).map((project) => (
              <div
                key={project.slug}
                className="surface-card flex flex-col justify-between rounded-2xl p-6 transition-all hover:border-[var(--accent)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-[var(--accent)]">{project.category}</span>
                    <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--fg-muted)]">
                      {project.domain_label.split("·")[0].trim()}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold">{project.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                    {project.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.tech_stack.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4 font-mono text-xs">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                  >
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <div className="flex items-center gap-3 text-[var(--fg-muted)]">
                    <span className="inline-flex items-center gap-1 opacity-70" title="GitHub placeholder">
                      <GitBranch className="h-3.5 w-3.5" /> Repo
                    </span>
                    <span className="inline-flex items-center gap-1 opacity-70" title="Live demo placeholder">
                      <ExternalLink className="h-3.5 w-3.5" /> Demo
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. END-TO-END SOFTWARE DEVELOPMENT WORKFLOW */}
      <section id="workflow" className="reveal-section border-t border-[var(--border)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                05 / End-to-End Software Development
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                8-Stage Engineering Lifecycle
              </h2>
            </div>
            <button
              type="button"
              onClick={runSdlcPipeline}
              disabled={autoRunning}
              className="rounded-full border border-[var(--accent)]/50 bg-[var(--accent)]/15 px-4 py-2 font-mono text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] transition-colors cursor-pointer disabled:opacity-50"
            >
              {autoRunning ? "RUNNING PIPELINE..." : "▶ RUN 8-STAGE PIPELINE"}
            </button>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SDLC_STEPS.map((st, idx) => (
              <button
                key={st.code}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`surface-card rounded-2xl p-5 text-left transition-all cursor-pointer ${
                  activeStep === idx ? "border-[var(--accent)] bg-[var(--accent)]/10" : ""
                }`}
              >
                <div className="font-mono text-xs text-[var(--accent)]">{st.code}</div>
                <div className="mt-1 font-display text-lg font-semibold">{st.title}</div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">{st.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 8. AI & GENERATIVE AI EXPLORATION */}
      <section id="ai-exploration" className="reveal-section border-t border-[var(--border)] bg-[var(--bg)]/80 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            06 / AI & Generative AI Exploration
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Hands-on experimentation in AI engineering.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--fg-muted)]">
            Focused on learning model internals, inference pipelines, and practical Python-based
            deployment workflows.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Generative AI",
                icon: Sparkles,
                items: [
                  "Stable Video Diffusion",
                  "Image-to-video generation",
                  "Diffusion models",
                  "Hugging Face Diffusers",
                ],
              },
              {
                title: "Machine Learning Infrastructure",
                icon: Cpu,
                items: ["PyTorch", "Model loading", "Model inference", "Precision management"],
              },
              {
                title: "AI Application Development",
                icon: Layers,
                items: [
                  "Python",
                  "FastAPI",
                  "Hugging Face Spaces",
                  "AI application deployment",
                ],
              },
            ].map((group) => {
              const Icon = group.icon;
              return (
                <div key={group.title} className="surface-card rounded-2xl p-6">
                  <div className="flex items-center gap-2 font-display text-lg font-semibold">
                    <Icon className="h-5 w-5 text-[var(--accent)]" />
                    <span>{group.title}</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-sm text-[var(--fg-muted)]">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. CAREER JOURNEY TIMELINE */}
      <section id="journey" className="reveal-section border-t border-[var(--border)] py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            07 / Career Journey
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Engineering progression.
          </h2>
          <div className="relative mt-10 space-y-4 pl-7">
            <div className="absolute bottom-2 left-1 top-2 w-[2px] rounded-full bg-[var(--border)]">
              <div
                ref={timelineFillRef}
                className="h-full w-full origin-top rounded-full bg-gradient-to-b from-[var(--accent)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)]"
              />
            </div>
            {CAREER_TIMELINE.map((item) => (
              <div key={item.stage} className="surface-card relative rounded-2xl p-5">
                <span className="font-mono text-[11px] text-[var(--accent)]">{item.tag}</span>
                <h3 className="mt-1 font-display text-lg font-semibold">{item.stage}</h3>
                <p className="mt-1.5 text-sm text-[var(--fg-muted)]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. CONTACT SECTION */}
      <section id="contact" className="reveal-section border-t border-[var(--border)] bg-[var(--bg)]/80 py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              08 / Contact
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Have an interesting project or opportunity?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--fg-muted)]">
              {profile.availability_note}
            </p>
            <div className="mt-6 space-y-2.5 font-mono text-xs text-[var(--fg-muted)]">
              <p className="flex items-center gap-2 text-[var(--fg)]">
                <Mail className="h-4 w-4 text-[var(--accent)]" />
                <span>{profile.email} (editable placeholder)</span>
              </p>
              <p>LinkedIn: [Add LinkedIn URL in Admin]</p>
              <p>GitHub: [Add GitHub URL in Admin]</p>
              <p>
                <a href={profile.resume_url} download className="text-[var(--accent)] hover:underline">
                  Download Resume →
                </a>
              </p>
            </div>
          </div>

          <form
            onSubmit={submitContact}
            className="surface-card space-y-4 rounded-2xl p-6 lg:col-span-7"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="c-name">
                  Name
                </label>
                <input
                  id="c-name"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="c-email">
                  Email
                </label>
                <input
                  id="c-email"
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="c-company">
                  Company / Organization
                </label>
                <input
                  id="c-company"
                  value={contactForm.company}
                  onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="c-type">
                  Inquiry Type
                </label>
                <select
                  id="c-type"
                  value={contactForm.inquiry_type}
                  onChange={(e) => setContactForm({ ...contactForm, inquiry_type: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
                >
                  <option value="opportunity">Software Engineering Role</option>
                  <option value="ai_engineering">AI / Backend Collaboration</option>
                  <option value="project">Project Inquiry</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="c-msg">
                Message
              </label>
              <textarea
                id="c-msg"
                rows={4}
                required
                minLength={10}
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center justify-between">
              <MagneticButton type="submit" disabled={contactStatus === "sending"}>
                {contactStatus === "sending" ? "Sending..." : "Send Message"}
              </MagneticButton>
              {contactStatus === "sent" && (
                <span className="font-mono text-xs text-emerald-400">
                  Inquiry received — thank you!
                </span>
              )}
              {contactStatus === "error" && (
                <span className="font-mono text-xs text-rose-400">
                  Could not submit right now. Please email {profile.email}.
                </span>
              )}
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
