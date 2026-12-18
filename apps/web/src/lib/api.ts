import type { BlogPost, Experience, Profile, Project, Skill } from "@/types/portfolio";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const DEFAULT_EMAIL_SUBJECT = "Connecting via pranjalshrivastava.in";
const DEFAULT_EMAIL_BODY = [
  "Hi Pranjal,",
  "",
  "I came across your portfolio (pranjalshrivastava.in) and would love to connect.",
  "",
  "Name: ",
  "Company / Role: ",
  "What you do / Purpose: ",
  "Message: ",
  "",
  "Best regards,",
].join("\n");

export function buildMailtoHref(email: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(DEFAULT_EMAIL_SUBJECT)}&body=${encodeURIComponent(DEFAULT_EMAIL_BODY)}`;
}

export function buildGmailComposeHref(email: string): string {
  return `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(email)}&su=${encodeURIComponent(DEFAULT_EMAIL_SUBJECT)}&body=${encodeURIComponent(DEFAULT_EMAIL_BODY)}`;
}

export const FALLBACK_PROFILE: Profile = {
  id: 1,
  name: "Pranjal Shrivastava",
  headline: "Software Engineer | Applied AI & Integrations",
  tagline:
    "I build custom ERP software and connect AI services to business workflows through APIs, chatbots, and automation.",
  bio: "At Netlink, I built software for government teams. At Oodles, I worked with clients to implement ERP systems from start to finish and develop custom ERP software. I then built AI features, including an AI chatbot and a medical chatbot. I also work with Python, FastAPI, and React.",
  location: "India · Remote friendly",
  availability_status: "Open to software engineering and applied AI roles",
  availability_note:
    "I'm always interested in connecting with engineers, teams, and organizations building meaningful technology.",
  years_experience: "Full-Cycle SDLC",
  email: "pranjal.shrivastava.dev@gmail.com",
  github_url: "",
  linkedin_url: "https://www.linkedin.com/in/pranjal-shrivastava-683116256/",
  youtube_url: "",
  calendar_url: "",
  resume_url: "/Pranjal-Shrivastava-Final.pdf",
};

export const FALLBACK_EXPERIENCE: Experience[] = [
  {
    id: 1,
    role: "Software Engineer",
    organization: "Netlink · Enterprise Software Development | Government Projects",
    period: "Professional Experience",
    location: "India",
    summary:
      "Worked as a Software Engineer at Netlink, contributing to the development and delivery of enterprise-level software solutions for government-sector clients across the complete software development lifecycle.",
    highlights: [
      "Client requirement gathering, communication, and requirement analysis",
      "Translating business requirements into technical solutions and implementation plans",
      "Backend application logic, frontend functionality, and MariaDB/SQL database operations",
      "Debugging, testing, stakeholder collaboration, client feedback enhancements, and deployment",
    ],
    skills: ["Python", "JavaScript", "Frappe Framework", "MariaDB", "SQL"],
    is_verified: true,
    is_published: true,
    sort_order: 1,
  },
  {
    id: 2,
    role: "Software Engineer",
    organization: "Oodles",
    period: "Professional Experience",
    location: "India",
    summary: "At Oodles, I worked directly with clients on end-to-end ERP implementations and built custom ERP software. I then developed AI features, including an AI chatbot and a medical chatbot.",
    highlights: ["Worked with clients from requirements gathering through ERP implementation.", "Developed custom ERP software around client workflows.", "Built AI features, an AI chatbot, and a medical chatbot."],
    skills: ["ERP implementation", "Custom ERP development", "AI features", "Chatbots"],
    is_verified: true,
    is_published: true,
    sort_order: 2,
  },
];

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: 1,
    slug: "government-enterprise-software-development",
    title: "e-Nagarpalika 2.0 — Government Enterprise Software (Door-to-Door & Trade License)",
    category: "Enterprise Software Engineering",
    domain_label: "Primary Project · Government · Netlink",
    summary:
      "Primary government-sector project at Netlink: contributed to the e-Nagarpalika 2.0 municipal platform across two core modules—Door-to-Door and Trade License—covering the complete SDLC from requirement gathering through testing and deployment.",
    problem_statement:
      "Government municipal platforms like e-Nagarpalika 2.0 require reliable, auditable workflows for Door-to-Door operations and Trade License processing.",
    technical_solution:
      "Engineered full-cycle application logic, frontend workflows, and MariaDB/SQL database operations for the e-Nagarpalika 2.0 Door-to-Door and Trade License modules, including debugging, stakeholder enhancements, and deployment.",
    tech_stack: ["Python", "JavaScript", "Frappe Framework", "MariaDB", "SQL"],
    architecture_mermaid:
      "flowchart LR\n  Req[Client Requirements] --> Analysis[Requirement Analysis]\n  Analysis --> Arch[Architecture & Planning]\n  Arch --> Dev[Door-to-Door & Trade License Modules]\n  Dev --> Test[Testing]\n  Test --> Deploy[Implementation & Deployment]",
    features: [
      "e-Nagarpalika 2.0 — Door-to-Door municipal workflow module",
      "e-Nagarpalika 2.0 — Trade License registration, renewal & management module",
      "Full-stack application logic, MariaDB/SQL operations, testing & deployment",
    ],
    screenshots: [],
    challenges: ["Aligning e-Nagarpalika 2.0 Door-to-Door & Trade License workflows with evolving government stakeholder requirements"],
    outcomes: ["Primary Government Project · Door-to-Door & Trade License modules in e-Nagarpalika 2.0"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 1,
  },
  {
    id: 2,
    slug: "react-web-application",
    title: "React Web Application",
    category: "Frontend Development",
    domain_label: "Previously Developed · Frontend",
    summary:
      "A React-based web application demonstrating component-based development and modern frontend engineering.",
    problem_statement: "Building modular, maintainable user interfaces with reusable React components.",
    technical_solution:
      "Structured component-based frontend architecture using React.js and JavaScript. (Editable until specific feature details are provided.)",
    tech_stack: ["React.js", "JavaScript"],
    architecture_mermaid: "",
    features: ["Component-based UI architecture (editable placeholder)"],
    screenshots: [],
    challenges: ["Maintaining clean component boundaries and responsive layout structure"],
    outcomes: ["Status: Previously Developed"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: "Editable project record — specific application features can be updated in Admin.",
    sort_order: 2,
  },
  {
    id: 3,
    slug: "fastapi-backend-development",
    title: "FastAPI Backend Development",
    category: "Backend Engineering",
    domain_label: "Learning / Development · Backend",
    summary:
      "A backend development project focused on building RESTful APIs using Python and FastAPI, exploring structured request validation, authentication, asynchronous endpoints, and API documentation.",
    problem_statement: "Designing type-safe, asynchronous Python REST APIs with clean validation and auth.",
    technical_solution:
      "Implemented RESTful endpoints using FastAPI and Pydantic schemas, JWT authentication flows, async request handlers, and interactive OpenAPI documentation.",
    tech_stack: ["Python", "FastAPI", "Pydantic", "JWT"],
    architecture_mermaid: "",
    features: [
      "Structured request and response validation with Pydantic",
      "JWT authentication and protected route patterns",
      "Asynchronous API endpoints and automatic OpenAPI documentation",
    ],
    screenshots: [],
    challenges: ["Structuring clean async dependencies and token validation"],
    outcomes: ["Status: Learning / Development"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 3,
  },
  {
    id: 4,
    slug: "api-performance-monitoring-visualization",
    title: "API Performance Monitoring & Visualization",
    category: "Backend Monitoring / Data Visualization",
    domain_label: "Learning / Exploration · Monitoring",
    summary:
      "An API monitoring concept designed to analyze backend performance, track request success rates, and visualize API response times.",
    problem_statement: "Gaining clear visibility into API latency, failed requests, and success-rate trends.",
    technical_solution:
      "Exploring a Python and FastAPI monitoring pipeline paired with Matplotlib to analyze request telemetry and render performance charts.",
    tech_stack: ["Python", "FastAPI", "Matplotlib"],
    architecture_mermaid: "",
    features: [
      "Request success-rate monitoring",
      "Failed request tracking",
      "API response-time analysis",
      "Performance visualization & metrics dashboards",
    ],
    screenshots: [],
    challenges: ["Aggregating latency percentiles and failure patterns cleanly"],
    outcomes: ["Status: Learning / Exploration"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 4,
  },
  {
    id: 7,
    slug: "rag-knowledge-systems",
    title: "RAG Systems & Semantic Retrieval",
    category: "AI Engineering / RAG",
    domain_label: "AI Project · Grounded Retrieval",
    summary:
      "Built Retrieval-Augmented Generation (RAG) pipelines with document chunking, embeddings, vector search, and grounded responses over custom knowledge bases.",
    problem_statement: "Standard LLMs hallucinate or lack private/domain-specific context.",
    technical_solution:
      "Implemented end-to-end RAG workflows in Python with chunking, embedding generation, semantic retrieval, and source-cited answer synthesis.",
    tech_stack: ["Python", "FastAPI", "RAG", "Embeddings", "Vector Search"],
    architecture_mermaid: "",
    features: ["Document ingestion & chunking", "Semantic vector retrieval", "Grounded responses with citations"],
    screenshots: [],
    challenges: ["Balancing retrieval precision with context window limits"],
    outcomes: ["Status: Active AI Project"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 7,
  },
  {
    id: 8,
    slug: "n8n-workflow-automation",
    title: "n8n Workflow Automation Pipelines",
    category: "Automation / Integrations",
    domain_label: "Automation · n8n",
    summary:
      "Automated multi-step business, notification, and AI workflows using self-hosted n8n, webhooks, scheduled triggers, and REST API integrations.",
    problem_statement: "Repetitive manual tasks across APIs, webhooks, and notifications slow down operations.",
    technical_solution:
      "Designed modular n8n workflows connecting HTTP APIs, webhooks, Python/AI endpoints, and conditional branching.",
    tech_stack: ["n8n", "Webhooks", "REST APIs", "Python", "Automation"],
    architecture_mermaid: "",
    features: ["Event-driven webhook & scheduled triggers", "API-to-API routing", "AI-assisted automation nodes"],
    screenshots: [],
    challenges: ["Handling retries, rate limits, and idempotency across external APIs"],
    outcomes: ["Status: Active Automation Work"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 8,
  },
  {
    id: 9,
    slug: "open-source-grok-bot",
    title: "Open-Source Grok Bot",
    category: "AI Engineering / Bots",
    domain_label: "Open Source · AI Bot",
    summary:
      "An open-source Grok-style conversational AI bot built for fast, interactive responses, tool/prompt workflows, and extensible integration.",
    problem_statement: "Proprietary chat bots lock users into closed ecosystems and recurring fees.",
    technical_solution:
      "Built an open-source bot architecture in Python supporting configurable LLM backends, streaming responses, and clean command handling.",
    tech_stack: ["Python", "LLM APIs", "Async IO", "Open Source"],
    architecture_mermaid: "",
    features: ["Configurable model backend & persona", "Streaming output", "Self-hostable open-source architecture"],
    screenshots: [],
    challenges: ["Keeping response latency low while managing conversation context"],
    outcomes: ["Status: Open-Source AI Project"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 9,
  },
  {
    id: 10,
    slug: "open-source-local-alternatives",
    title: "Open-Source & Local Alternatives to Paid Services",
    category: "Self-Hosted / Local AI & Tools",
    domain_label: "Open Source · Local-First",
    summary:
      "Building and self-hosting open-source, local-first alternatives to popular paid AI and developer SaaS services with full data privacy and zero subscription lock-in.",
    problem_statement: "Paid SaaS and AI tools create recurring costs, rate limits, and privacy trade-offs.",
    technical_solution:
      "Combined local AI services, self-hosted automation (n8n), Python/FastAPI backends, and open-source tooling to replicate paid workflows locally.",
    tech_stack: ["Python", "FastAPI", "n8n", "Self-Hosted"],
    architecture_mermaid: "",
    features: ["Local-first execution & data ownership", "Zero mandatory paid API keys", "Modular service replacements"],
    screenshots: [],
    challenges: ["Optimizing resource usage on local/consumer hardware"],
    outcomes: ["Status: Ongoing Open-Source Initiative"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 10,
  },
  {
    id: 11,
    slug: "mcp-servers-and-integrations",
    title: "MCP Servers & AI Tool Protocols",
    category: "MCP / AI Infrastructure",
    domain_label: "AI Infrastructure · MCP",
    summary:
      "Designed and built Model Context Protocol (MCP) servers using the official Python SDK and FastMCP over Streamable HTTP, exposing structured read-only tools, resources, and reusable prompts for AI agents.",
    problem_statement: "AI assistants need safe, standardized access to structured tools and data without shell/filesystem exposure.",
    technical_solution:
      "Implemented Streamable HTTP MCP servers in Python with Pydantic input validation, rate limiting, and read-only public tool boundaries.",
    tech_stack: ["Python", "MCP SDK", "FastMCP", "Streamable HTTP", "Pydantic"],
    architecture_mermaid: "",
    features: ["Structured Pydantic tool schemas", "MCP resources & prompts", "Rate limiting & read-only boundaries"],
    screenshots: [],
    challenges: ["Enforcing strict read-only boundaries and transport reliability"],
    outcomes: ["Status: Active MCP Engineering"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 11,
  },
  {
    id: 12,
    slug: "fastapi-ai-applications",
    title: "FastAPI AI & Streaming Applications",
    category: "AI Engineering / FastAPI",
    domain_label: "AI Backend · FastAPI",
    summary:
      "Built production-ready FastAPI AI backends featuring SSE token streaming, provider-independent LLM adapters, RAG retrieval, prompt-injection guards, and deterministic search fallbacks.",
    problem_statement: "AI web apps need low-latency streaming, cost monitoring, and graceful fallbacks when keys are absent.",
    technical_solution:
      "Architected async FastAPI services with SQLAlchemy, SSE streaming endpoints, daily token quota tracking, and deterministic retrieval fallbacks.",
    tech_stack: ["Python", "FastAPI", "SSE", "RAG", "SQLAlchemy", "PostgreSQL"],
    architecture_mermaid: "",
    features: ["Real-time SSE AI streaming", "Provider-independent LLM + fallback", "Prompt-injection guards & token logging"],
    screenshots: [],
    challenges: ["Handling streaming errors and untrusted retrieved context safely"],
    outcomes: ["Status: Active AI Backend Work"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 12,
  },
];

export const FALLBACK_SKILLS: Skill[] = [
  { id: 1, name: "Python", category: "Programming Languages", description: "Hands-on Experience · Core language for enterprise backends, FastAPI services, and AI integrations.", is_featured: true, is_published: true, related_project_slugs: ["government-enterprise-software-development", "fastapi-backend-development"] },
  { id: 2, name: "JavaScript", category: "Programming Languages", description: "Hands-on Experience · Full-stack web development, client logic, and React interfaces.", is_featured: true, is_published: true, related_project_slugs: ["government-enterprise-software-development", "react-web-application"] },
  { id: 3, name: "React.js", category: "Frontend Development", description: "Hands-on Experience · Component-based UI architecture and modern web applications.", is_featured: true, is_published: true, related_project_slugs: ["react-web-application"] },
  { id: 4, name: "React Native", category: "Frontend Development", description: "Hands-on Experience · Cross-platform mobile interface development.", is_featured: false, is_published: true, related_project_slugs: [] },
  { id: 5, name: "HTML", category: "Frontend Development", description: "Hands-on Experience · Semantic markup and accessible document structure.", is_featured: false, is_published: true, related_project_slugs: [] },
  { id: 6, name: "CSS", category: "Frontend Development", description: "Hands-on Experience · Responsive layout engineering and visual systems.", is_featured: false, is_published: true, related_project_slugs: [] },
  { id: 7, name: "FastAPI", category: "Backend Development", description: "Currently Learning · High-performance RESTful APIs, Pydantic validation, and async endpoints.", is_featured: true, is_published: true, related_project_slugs: ["fastapi-backend-development"] },
  { id: 8, name: "Frappe Framework", category: "Backend Development", description: "Hands-on Experience · Enterprise application development and server-side business logic.", is_featured: true, is_published: true, related_project_slugs: ["government-enterprise-software-development"] },
  { id: 9, name: "REST APIs", category: "Backend Development", description: "Hands-on Experience · Designing and integrating structured HTTP service contracts.", is_featured: true, is_published: true, related_project_slugs: ["fastapi-backend-development"] },
  { id: 10, name: "JWT Authentication", category: "Backend Development", description: "Currently Learning · Stateless token-based authentication and route protection.", is_featured: false, is_published: true, related_project_slugs: ["fastapi-backend-development"] },
  { id: 11, name: "Asynchronous Programming", category: "Backend Development", description: "Currently Learning · Non-blocking async I/O patterns in Python.", is_featured: false, is_published: true, related_project_slugs: ["fastapi-backend-development"] },
  { id: 12, name: "MariaDB", category: "Databases", description: "Hands-on Experience · Relational data modeling and enterprise database operations.", is_featured: true, is_published: true, related_project_slugs: ["government-enterprise-software-development"] },
  { id: 13, name: "SQL", category: "Databases", description: "Hands-on Experience · Complex queries, schema design, and data integrity.", is_featured: true, is_published: true, related_project_slugs: ["government-enterprise-software-development"] },
  { id: 14, name: "Firebase", category: "Databases", description: "Experimentation · Real-time cloud database and application backend services.", is_featured: false, is_published: true, related_project_slugs: [] },
  { id: 15, name: "NoSQL", category: "Databases", description: "Experimentation · Document-oriented data modeling patterns.", is_featured: false, is_published: true, related_project_slugs: [] },
  {"id": 16, "name": "AI integrations", "category": "Applied AI & Integrations", "description": "Hands-on Experience · Connect AI services to applications through Python and FastAPI.", "is_featured": true, "is_published": true, "related_project_slugs": ["fastapi-ai-applications", "mcp-servers-and-integrations"]},
  {"id": 17, "name": "AI chatbots", "category": "Applied AI & Integrations", "description": "Hands-on Experience · Built an AI chatbot and a medical chatbot at Oodles.", "is_featured": true, "is_published": true, "related_project_slugs": ["open-source-grok-bot"]},
  {"id": 18, "name": "Workflow automation", "category": "Applied AI & Integrations", "description": "Hands-on Experience · Connect webhooks and APIs to automate business tasks.", "is_featured": true, "is_published": true, "related_project_slugs": ["n8n-workflow-automation"]},
  {"id": 19, "name": "Custom ERP", "category": "Applied AI & Integrations", "description": "Hands-on Experience · Worked with clients on ERP implementation and custom software at Oodles.", "is_featured": true, "is_published": true, "related_project_slugs": []},
  { id: 26, name: "RAG Pipelines", category: "Applied AI & Integrations", description: "Hands-on Experience · Document chunking, embeddings, vector retrieval, and grounded generation.", is_featured: true, is_published: true, related_project_slugs: ["rag-knowledge-systems"] },
  { id: 27, name: "n8n Automation", category: "Applied AI & Integrations", description: "Hands-on Experience · Self-hosted workflow orchestration, webhooks, and API automation.", is_featured: true, is_published: true, related_project_slugs: ["n8n-workflow-automation"] },
  { id: 28, name: "Open-Source & Local AI", category: "Applied AI & Integrations", description: "Hands-on Experience · Building local and open-source alternatives to paid AI/SaaS services.", is_featured: true, is_published: true, related_project_slugs: ["open-source-grok-bot", "open-source-local-alternatives"] },
  { id: 29, name: "MCP (Model Context Protocol)", category: "Applied AI & Integrations", description: "Hands-on Experience · Building Streamable HTTP MCP servers with typed tools, resources, and prompts.", is_featured: true, is_published: true, related_project_slugs: ["mcp-servers-and-integrations"] },
  { id: 30, name: "Redux", category: "Frontend Development", description: "Technology Exploration · Predictable state management explored alongside React Native.", is_featured: false, is_published: true, related_project_slugs: [] },
  { id: 31, name: "Prometheus & Grafana", category: "Backend tooling", description: "Learning / Roadmap · API monitoring metrics and observability dashboards.", is_featured: false, is_published: true, related_project_slugs: ["api-performance-monitoring-visualization"] },
  { id: 32, name: "Locust & Docker", category: "Backend tooling", description: "Learning / Roadmap · Concurrent API load testing and containerized test environments.", is_featured: false, is_published: true, related_project_slugs: [] },
];

export const FALLBACK_BLOG: BlogPost[] = [
  {
    id: 1,
    slug: "full-cycle-enterprise-software-engineering",
    title: "Full-Cycle Software Engineering: From Client Requirements to Delivery",
    excerpt: "A practical walkthrough of how discovery, analysis, architecture, testing, and deployment work together to ship reliable enterprise software.",
    content_md: "## Why Most Software Projects Struggle\n\nMost failures happen when teams code before understanding real workflows.\n\n## What to Do Next\n\nWrite a one-page list of user roles, core workflows, and failure cases before coding.",
    category: "Backend development",
    tags: ["SDLC", "Software Engineering", "Architecture"],
    reading_time_min: 6,
    is_published: true,
    published_at: "2026-12-01T10:00:00Z",
  },
  {
    id: 2,
    slug: "end-to-end-erp-implementations-and-custom-workflows",
    title: "End-to-End ERP Implementations & Custom Business Workflows",
    excerpt: "How I work with clients from requirement gathering through custom ERP modules, database operations, and production rollout.",
    content_md: "## Why Off-the-Shelf ERP Needs Customization\n\nStandard ERP screens often leave teams relying on side spreadsheets.\n\n## What to Do Next\n\nPick the one manual spreadsheet your team still uses alongside your ERP and automate it first.",
    category: "ERP & Integrations",
    tags: ["ERP", "Custom Software", "SQL", "SDLC"],
    reading_time_min: 6,
    is_published: true,
    published_at: "2026-12-06T10:00:00Z",
  },
  {
    id: 3,
    slug: "building-ai-and-medical-chatbots-with-rag",
    title: "Building Production AI & Medical Chatbots with RAG",
    excerpt: "How retrieval-augmented generation (RAG) keeps AI chatbots accurate, grounded in verified records, and safe from hallucinations.",
    content_md: "## How RAG Solves Hallucinations\n\nRetrieve verified chunks first, ground answers strictly in context, and add prompt-injection guardrails.\n\n## What to Do Next\n\nTry Ask AI on this site to see grounded RAG retrieval in action.",
    category: "Applied AI",
    tags: ["RAG", "FastAPI", "Chatbots", "Python"],
    reading_time_min: 6,
    is_published: true,
    published_at: "2026-12-10T10:00:00Z",
  },
  {
    id: 4,
    slug: "connecting-ai-agents-with-mcp-and-apis",
    title: "Connecting AI Agents to Business Systems via MCP & APIs",
    excerpt: "Bridging FastAPI backends, automation workflows, and Model Context Protocol (MCP) servers for practical AI integrations.",
    content_md: "## Moving Beyond Standalone Chat\n\nWrap typed REST APIs and MCP read/search tools so AI can interact safely with real data.\n\n## What to Do Next\n\nStart with one read-only integration before enabling write actions.",
    category: "AI Integrations",
    tags: ["MCP", "n8n", "FastAPI", "Automation"],
    reading_time_min: 5,
    is_published: true,
    published_at: "2026-12-14T10:00:00Z",
  },
  {
    id: 5,
    slug: "government-enterprise-software-reliability",
    title: "Building Reliable Enterprise Software for Government Teams",
    excerpt: "Lessons from building mission-critical government applications: clear requirements, strong database integrity, and disciplined testing.",
    content_md: "## Core Practices That Keep Systems Stable\n\nClear requirement sign-off, normalized MariaDB/SQL schemas, and full-SDLC testing.\n\n## What to Do Next\n\nAudit critical forms for missing validation rules to prevent bad data at the boundary.",
    category: "Enterprise Systems",
    tags: ["Government", "Enterprise", "MariaDB", "Testing"],
    reading_time_min: 5,
    is_published: true,
    published_at: "2026-12-16T10:00:00Z",
  },
  {
    id: 6,
    slug: "python-fastapi-and-react-architecture",
    title: "How I Structure FastAPI + React Apps for Speed & Clarity",
    excerpt: "A clear blueprint for pairing Python/FastAPI backends with modern React/Next.js frontends without over-engineering.",
    content_md: "## My Go-To Structure\n\nPydantic contracts, thin routes with a dedicated service layer, and graceful frontend fallbacks.\n\n## What to Do Next\n\nExplore the Projects and Skills 3D pages to see these patterns in production.",
    category: "Full-Stack",
    tags: ["Python", "FastAPI", "React", "Architecture"],
    reading_time_min: 5,
    is_published: true,
    published_at: "2026-12-18T10:00:00Z",
  },
];

async function fetchJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export async function getProfile(): Promise<Profile> {
  return fetchJson<Profile>("/profile", FALLBACK_PROFILE);
}

export async function getSkills(): Promise<Skill[]> {
  return fetchJson<Skill[]>("/skills", FALLBACK_SKILLS);
}

export async function getExperience(): Promise<Experience[]> {
  const jobs = await fetchJson<Experience[]>("/experience", FALLBACK_EXPERIENCE);
  // Older API caches may still contain the original seed placeholder.
  const oodles = FALLBACK_EXPERIENCE.find(job => job.organization === "Oodles");
  return jobs.map(job =>
    oodles && job.organization === "Oodles · Editable Employment Record" &&
    job.summary.startsWith("Separate employment entry for Oodles.")
      ? { ...job, organization: oodles.organization, period: oodles.period,
          summary: oodles.summary, skills: oodles.skills, highlights: oodles.highlights }
      : job
  );
}

export async function getProjects(category?: string): Promise<Project[]> {
  const qs = category && category !== "All" ? `?category=${encodeURIComponent(category)}` : "";
  const data = await fetchJson<{ items: Project[] }>(`/projects${qs}`, {
    items: FALLBACK_PROJECTS,
  });
  return data.items;
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  try {
    const res = await fetch(`${API_BASE}/projects/${encodeURIComponent(slug)}`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) {
      return FALLBACK_PROJECTS.find((p) => p.slug === slug) || null;
    }
    return (await res.json()) as Project;
  } catch {
    return FALLBACK_PROJECTS.find((p) => p.slug === slug) || null;
  }
}

export async function getBlogPosts(category?: string, q?: string): Promise<BlogPost[]> {
  const params = new URLSearchParams();
  if (category && category !== "All") params.set("category", category);
  if (q) params.set("q", q);
  const qs = params.toString() ? `?${params.toString()}` : "";
  const data = await fetchJson<{ items: BlogPost[] }>(`/blog${qs}`, {
    items: FALLBACK_BLOG,
  });
  return data.items;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const res = await fetch(`${API_BASE}/blog/${encodeURIComponent(slug)}`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return FALLBACK_BLOG.find((p) => p.slug === slug) || null;
    return (await res.json()) as BlogPost;
  } catch {
    return FALLBACK_BLOG.find((p) => p.slug === slug) || null;
  }
}
