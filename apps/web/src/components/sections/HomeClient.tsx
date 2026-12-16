"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Cpu,
  Download,

  FlaskConical,
  FolderGit2,

  Layers,
  Mail,
  Sparkles,
  Terminal as TerminalIcon,
  ArrowDown, ArrowUpRight, Monitor, Database, Bot, PanelsTopLeft, Server, Network,
} from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { Workspace, Arcade, Lab } from "@/components/three/Universe";
import { WorkflowDeck } from "@/components/three/WorkflowDeck";
import { SkillKeyboard } from "@/components/three/SkillKeyboard";
import { ProjectDisk } from "@/components/three/ProjectDisk";
import { HeroSceneWrapper } from "@/components/three/HeroSceneWrapper";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { API_BASE } from "@/lib/api";
import type { Experience, Profile, Project, Skill } from "@/types/portfolio";

gsap.registerPlugin(ScrollTrigger);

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

const CAREER_ICONS = [Database, Bot, PanelsTopLeft, Server, Network];
const CAREER_TIMELINE = [
  {
    stage: "Enterprise Software Engineering · Netlink",
    tag: "01 / First company",
    detail:
      "Software Engineer contributing to government-sector enterprise software solutions across requirement analysis, backend/frontend development, MariaDB/SQL operations, testing, and deployment.",
  },
  {
    stage: "Software Engineer · Oodles",
    tag: "02 / Second company",
    detail:
      "I worked directly with clients to implement ERP systems and build custom ERP software. I then developed AI features, including an AI chatbot and a medical chatbot.",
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
    stage: "Applied AI & integrations",
    tag: "Chatbots & automation",
    detail:
      "I connect AI services to applications with FastAPI, build chatbots that retrieve answers from documents, and automate workflows with n8n and MCP.",
  },
];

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
  const oodles = experience.find(job => job.organization.startsWith("Oodles"));
  const netlink = experience.find(job => job.organization.startsWith("Netlink"));
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    company: "",
    inquiry_type: "opportunity",
    message: "",
  });
  const [contactStatus, setContactStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {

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

    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      if (progressRef.current) {
        gsap.fromTo(progressRef.current, {scaleX:0}, {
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
      gsap.from(".server-unit", {
        y: -45, rotationY: -36, rotationX: 12, stagger: -.18,
        scrollTrigger: {trigger: ".rack", start: "top 95%", end: "center 60%", scrub: .25},
      });
      gsap.fromTo(".desk-camera", {scale: .76, y: 68, rotationX: 14}, {
        scale: 1, y: 0, rotationX: 0, ease: "none",
        scrollTrigger: {trigger: "#desk", start: "top bottom", end: "center center", scrub: .3}
      });
      const shots = gsap.utils.toArray<HTMLElement>(".career-shot");
      const reel = gsap.timeline({
        scrollTrigger: {
          trigger: shots[0], endTrigger: shots[shots.length-1],
          start:"center center", end:"center center", scrub:.3,
        }
      });
      shots.slice(1).forEach((_, index) => {
        reel.to(".milestone-reel", {rotationX: -(index+1)*360/shots.length, ease:"power2.inOut"});
      });
      shots.forEach((shot) => {
        gsap.fromTo(shot, {rotationY: -18, z: -180, xPercent: 6}, {
          rotationY: 0, z: 0, xPercent: 0, ease:"power2.out",
          scrollTrigger: {trigger:shot, start:"top bottom", end:"center 52%", scrub:.25}
        });
      });
      gsap.from(".tape-shell", {
        rotationX: 24, rotationZ: -7, y: -45, transformPerspective: 900,
        scrollTrigger: {trigger: ".tape-slot", start: "top 95%", end: "center 68%", scrub: .25},
      });
      const board = rootRef.current?.querySelector(".key-board");
      if (board) {
        gsap.from(board.querySelectorAll("button span"), {
          y: -36, rotationX: 55, stagger: .035, ease: "power2.out",
          scrollTrigger: {trigger: board, start: "top 95%", end: "center 65%", scrub: .25},
        });
      }
      gsap.from(".arcade-bezel", {
        rotationY:-22, rotationZ:4, y:40, ease:"power2.out",
        scrollTrigger: {trigger: ".arcade", start:"top 98%", end:"center 52%", scrub:.25},
      });
      gsap.utils.toArray<HTMLElement>("#ai-exploration .surface-card, .oodles").forEach((card) => {
        gsap.from(card, {
          y: 55, rotationX: -10, transformPerspective: 850, ease: "none",
          scrollTrigger: { trigger: card, start: "top bottom", end: "top 65%", scrub: true },
        });
      });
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

  return (
    <div ref={rootRef} className="portfolio relative">
      {/* Scroll Progress Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
        <div
          ref={progressRef}
          className="h-full origin-left bg-gradient-to-r from-[var(--accent)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)]"
        />
      </div>
      <div className="intro">
        <HeroSceneWrapper />
        <section className="opening">
          <div className="identity">
            <div className="eyebrow"><i /> Software engineer · Applied AI</div>
            <h1 className="font-display">{profile.name.split(" ")[0]}<br /><em>{profile.name.split(" ").slice(1).join(" ")}.</em></h1>
            <p>I build custom ERP software and connect AI services to business workflows through APIs, chatbots, and automation.</p>
            <div className="actions">
              <a href="#projects">View projects <ArrowUpRight size={19}/></a>
              <a href={profile.resume_url} download><Download size={17}/> Resume</a>
            </div>
          </div>
          <div className="scroll-cue"><a href="#about"><ArrowDown size={18}/> Scroll to unpack</a><a href="#desk"><Monitor size={17}/> Visit my desk</a></div>
        </section>
        <section id="about" className="reveal-section">
          <div className="eyebrow">01 / About me</div>
          <h2 className="font-display">Inside the stack.</h2>
          <p>{profile.bio}</p>
          <Link className="inline-flex gap-2 mt-6 text-[var(--accent)]" href="/skills">Explore my 3D skill map <ArrowUpRight/></Link>
        </section>
      </div>


      <Workspace/>
      {/* 4. TECHNICAL EXPERTISE */}
      <section id="skills" className="border-t border-[var(--border)] bg-[var(--bg)]/80 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                02 / Technical Expertise
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                My toolkit
              </h2>
            </div>
            <Link href="/skills" className="font-mono text-xs text-[var(--accent)] hover:underline">
              Open 3D Skill Universe →
            </Link>
          </div>

          <p className="mt-3 text-[var(--fg-muted)]">Press a key to explore how I use each technology.</p>
          <SkillKeyboard skills={skills}/>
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
            Government software · Custom ERP · AI chatbots
          </p>

          {netlink && (
            <article className="netlink mt-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest mb-3">01 / First company</p>
                <h3 className="font-display text-3xl font-semibold">Netlink</h3>
                <p className="mt-2 font-mono text-sm">{netlink.role}</p>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed">{netlink.summary}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {netlink.skills.map(skill=><li key={skill} className="border px-3 py-1 text-xs font-mono">{skill}</li>)}
                </ul>
              </div>
              <div className="rack" aria-hidden="true">
                {["WEB", "API", "SQL"].map(name => (
                  <div className="server-unit" key={name}>
                    <span>{name}</span><i/><b/>
                  </div>
                ))}
              </div>
              <details className="col-span-full mt-6" onToggle={() => ScrollTrigger.refresh()}>
                <summary className="font-mono text-sm cursor-pointer">Delivery process and responsibilities</summary>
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

              </details>
            </article>
          )}

          {oodles && (
            <article className="oodles mt-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest mb-3">02 / Second company</p>
                <h3 className="font-display text-3xl font-semibold">Oodles</h3>
                <p className="mt-2 font-mono text-sm">{oodles.role}</p>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed">{oodles.summary}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {oodles.skills.map(skill=><li key={skill} className="border px-3 py-1 text-xs font-mono">{skill}</li>)}
                </ul>
              </div>
              <div className="bot-stage" aria-hidden="true">
                <div className="bot-head"><i/><i/><b/></div>
                <div className="bot-chat"><i/><i/><i/></div>
              </div>
            </article>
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
                Project arcade
              </h2>
            </div>
            <Link href="/projects" className="font-mono text-xs text-[var(--accent)] hover:underline">
              Filter all projects →
            </Link>
          </div>

          <Arcade projects={projects}/>
          <details className="archive" onToggle={()=>ScrollTrigger.refresh()}>
            <summary>Browse the project list ({projects.length})</summary>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <div
                key={project.slug}
                className="surface-card flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-[var(--accent)]"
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
                  <ProjectDisk number={index + 1}/>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                  >
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                </div>
              </div>
            ))}
          </div>
          </details>
        </div>
      </section>

      {/* 7. END-TO-END SOFTWARE DEVELOPMENT WORKFLOW */}
      <section id="workflow" className="reveal-section border-t border-[var(--border)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">05 / Engineering process</p>
          <h2 className="mt-2 font-display font-semibold">From discovery to deployment</h2>
          <WorkflowDeck />
        </div>
      </section>

      {/* 8. APPLIED AI */}
      <section id="ai-exploration" className="reveal-section border-t border-[var(--border)] bg-[var(--bg)]/80 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            06 / Applied AI & integrations
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            AI in practice
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--fg-muted)]">
            Step through an API request, see how a chatbot retrieves information, or follow a message from question to reply.
          </p>

          <Lab/>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "AI chatbots",
                icon: Sparkles,
                items: ["AI chatbot at Oodles", "Medical chatbot at Oodles", "Streaming responses"],
              },
              {
                title: "Knowledge retrieval",
                icon: Cpu,
                items: ["Document search", "RAG pipelines", "Answers with sources"],
              },
              {
                title: "Application integrations",
                icon: Layers,
                items: ["FastAPI and REST APIs", "n8n automation", "MCP tools"],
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
          <div className="career-sequence">
            <div className="milestone-frame" aria-hidden="true">
              <div className="milestone-reel">
                {CAREER_ICONS.map((Icon,index) => (
                  <div key={index} style={{transform: `rotateX(${index*360/CAREER_ICONS.length}deg) translateZ(77px)`}}>
                    <Icon size={44} strokeWidth={1.6}/>
                    <strong>0{index+1}</strong>
                  </div>
                ))}
              </div>
            </div>
          <div className="career-film relative space-y-4 pl-7">
            <div className="absolute bottom-2 left-1 top-2 w-[2px] rounded-full bg-[var(--border)]">
              <div
                ref={timelineFillRef}
                className="h-full w-full origin-top rounded-full bg-gradient-to-b from-[var(--accent)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)]"
              />
            </div>
            {CAREER_TIMELINE.map((item,index) => (
              <div key={item.stage} className="career-shot surface-card relative rounded-2xl p-5">
                <b aria-hidden="true">0{index+1}</b>
                <span className="font-mono text-[11px] text-[var(--accent)]">{item.tag}</span>
                <h3 className="mt-1 font-display text-lg font-semibold">{item.stage}</h3>
                <p className="mt-1.5 text-sm text-[var(--fg-muted)]">{item.detail}</p>
              </div>
            ))}
          </div>
          </div>
        </div>
      </section>

      {/* 10. CONTACT SECTION */}
      {/* PROMINENT PAGE DISCOVERY STRIP */}
      <section className="border-t border-[var(--border)] bg-[var(--bg-elevated)]/60 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              Explore the portfolio
            </p>
            <span className="font-mono text-[11px] text-[var(--fg-muted)]">
              
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { href: "/projects", title: "Projects & Case Studies", desc: "Architecture and implementation", icon: FolderGit2 },
              { href: "/skills", title: "3D Skill Universe", desc: "Interactive 3D & 2D map of verified tech", icon: Cpu },
              { href: "/ai", title: "Ask Pranjal AI", desc: "Chat with my verified experience & resume", icon: Sparkles },
              { href: "/recruiter", title: "Recruiter JD Matcher", desc: "Paste a job description to check alignment", icon: Briefcase },
              { href: "/terminal", title: "Developer Terminal", desc: "Interactive CLI with simulated commands", icon: TerminalIcon },
              { href: "/labs", title: "Engineering Labs", desc: "Live REST API, RAG search & MCP explorer", icon: FlaskConical },
              { href: "/blog", title: "Technical Blog", desc: "Notes on software delivery and integrations", icon: BookOpen },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="surface-card group flex items-start gap-3 rounded-xl p-3.5 transition-colors hover:border-[var(--accent)]"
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

      <section id="contact" className="reveal-section border-t border-[var(--border)] bg-[var(--bg)]/80 py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              08 / Contact
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Let’s build something.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--fg-muted)]">
              {profile.availability_note}
            </p>
            <div className="mt-6 space-y-2.5 font-mono text-xs text-[var(--fg-muted)]">
              <p className="flex items-center gap-2 text-[var(--fg)]">
                <Mail className="h-4 w-4 text-[var(--accent)]" />
                <a href={`mailto:${profile.email}`} className="hover:underline">{profile.email}</a>
              </p>
              {profile.linkedin_url && <p><a href={profile.linkedin_url}>LinkedIn ↗</a></p>}
              {profile.github_url && <p><a href={profile.github_url}>GitHub ↗</a></p>}
              <p>
                <a href={profile.resume_url} download className="text-[var(--accent)] hover:underline">
                  Download Resume →
                </a>
              </p>
            </div>
            <div className="mail-scene" aria-hidden="true" data-status={contactStatus}>
              <div className="envelope">
                <div className="letter" style={{ transform: `translateY(-${Math.min(64, contactForm.message.length * 1.2)}px)` }}>
                  <b>PS.</b>
                  {[0, 1, 2].map(row => <i key={row} style={{width: Math.min(100, Math.max(0, contactForm.message.length - row * 20) * 5) + "%"}}/>)}
                </div>
                <div className="mail-fold"/>
              </div>
            </div>
          </div>

          <form
            onChange={() => { if (contactStatus !== "sending") setContactStatus("idle"); }}
            onSubmit={submitContact}
            className="surface-card space-y-4 rounded-2xl p-6 lg:col-span-7"
            aria-busy={contactStatus === "sending"}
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
            <div className="flex flex-wrap gap-4 items-center justify-between" aria-live="polite">
              <MagneticButton type="submit" disabled={contactStatus === "sending"}>
                {contactStatus === "sending" ? "Sending..." : "Send Message"}
              </MagneticButton>
              {contactStatus === "sent" && (
                <span className="font-mono text-xs text-[var(--fg)]">
                  Inquiry received — thank you!
                </span>
              )}
              {contactStatus === "error" && (
                <span className="font-mono text-xs text-[var(--fg)]">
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
