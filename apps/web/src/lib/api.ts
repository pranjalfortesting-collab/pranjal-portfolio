import type { BlogPost, Experience, Profile, Project, Skill } from "@/types/portfolio";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const FALLBACK_PROFILE: Profile = {
  id: 1,
  name: "Pranjal Shrivastava",
  headline: "Software Engineer | Full-Stack Developer | AI Engineer",
  tagline:
    "I'm Pranjal Shrivastava, a Software Engineer focused on building reliable software solutions, developing scalable backend systems, and exploring the possibilities of Artificial Intelligence.",
  bio: "I am a Software Engineer experienced in end-to-end software development across the complete lifecycle — from understanding client requirements and business problems to architecture, frontend and backend implementation, database-driven operations, testing, deployment, and delivery. With enterprise experience in government-sector software at Netlink alongside Python backend engineering with FastAPI and hands-on experimentation in PyTorch, Diffusers, and Stable Video Diffusion, I focus on solving real-world problems through reliable, scalable systems.",
  location: "India · Remote friendly",
  availability_status: "Open to Software Engineering & AI Engineering Roles",
  availability_note:
    "I'm always interested in connecting with engineers, teams, and organizations building meaningful technology.",
  years_experience: "Full-Cycle SDLC",
  email: "contact@pranjalshrivastava.in",
  github_url: "",
  linkedin_url: "",
  youtube_url: "",
  calendar_url: "",
  resume_url: `${API_BASE}/resume/download`,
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
    organization: "Oodles · Editable Employment Record",
    period: "Professional Experience (Details Pending)",
    location: "India",
    summary:
      "Separate employment entry for Oodles. Project details, AI/ML technologies, and specific client responsibilities can be updated directly in the Admin console once verified.",
    highlights: ["Editable placeholder — awaiting verified Oodles project details and stack"],
    skills: ["Python", "Software Engineering"],
    is_verified: true,
    is_published: true,
    sort_order: 2,
  },
];

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: 1,
    slug: "government-enterprise-software-development",
    title: "Government Enterprise Software Development",
    category: "Enterprise Software Engineering",
    domain_label: "Professional Experience · Netlink",
    summary:
      "Contributed to government-sector enterprise software development at Netlink, participating in the complete development lifecycle, including client requirement understanding, technical implementation, application development, testing, and deployment.",
    problem_statement:
      "Government-sector enterprise workflows require reliable, auditable software translated accurately from complex stakeholder and operational requirements.",
    technical_solution:
      "Executed full-cycle software engineering across requirement analysis, implementation planning, backend and frontend development, MariaDB/SQL database operations, testing, and deployment support.",
    tech_stack: ["Python", "JavaScript", "Frappe Framework", "MariaDB", "SQL"],
    architecture_mermaid:
      "flowchart LR\n  Req[Client Requirements] --> Analysis[Requirement Analysis]\n  Analysis --> Arch[Architecture & Planning]\n  Arch --> Dev[Development]\n  Dev --> Test[Testing]\n  Test --> Deploy[Implementation & Deployment]",
    features: [
      "Client requirement gathering and technical translation",
      "Full-stack application logic and MariaDB/SQL database operations",
      "Testing, stakeholder feedback integration, and deployment support",
    ],
    screenshots: [],
    challenges: ["Aligning enterprise technical implementations with evolving stakeholder requirements"],
    outcomes: ["Status: Professional Experience"],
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
    id: 5,
    slug: "stable-video-diffusion-ai-video-generation",
    title: "Stable Video Diffusion – AI Video Generation",
    category: "Generative AI / Deep Learning",
    domain_label: "Hands-on Experimentation · Generative AI",
    summary:
      "Exploring image-to-video generation using Stable Video Diffusion, PyTorch, and Hugging Face Diffusers.",
    problem_statement: "Understanding how pretrained video diffusion pipelines run and manage GPU/CPU precision.",
    technical_solution:
      "Hands-on experimentation loading pretrained Stable Video Diffusion models via Hugging Face Diffusers and PyTorch to inspect temporal autoencoder components and generate video frames.",
    tech_stack: ["Python", "PyTorch", "Hugging Face Diffusers", "Stable Video Diffusion"],
    architecture_mermaid: "",
    features: [
      "Loading pretrained diffusion models",
      "Video-generation pipelines & model inference",
      "Temporal autoencoder components & PyTorch precision handling",
      "AI-generated video frames",
    ],
    screenshots: [],
    challenges: ["Managing PyTorch tensor precision and memory constraints during inference"],
    outcomes: ["Status: Hands-on Experimentation"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 5,
  },
  {
    id: 6,
    slug: "hugging-face-spaces-ai-deployment",
    title: "Hugging Face Spaces – AI Deployment",
    category: "AI Engineering / Deployment",
    domain_label: "Exploration · AI Deployment",
    summary:
      "Exploring AI application deployment through Hugging Face Spaces, including understanding how existing AI applications can be duplicated and run in a personal deployment environment.",
    problem_statement: "Packaging and running Python AI applications in reproducible hosted Spaces.",
    technical_solution:
      "Experimenting with Hugging Face Spaces environments, duplicating existing AI apps, and configuring Python runtime dependencies for inference.",
    tech_stack: ["Python", "Hugging Face", "Hugging Face Spaces"],
    architecture_mermaid: "",
    features: [
      "Duplicating and configuring AI Spaces in a personal environment",
      "Inspecting hosted Python inference workflows",
    ],
    screenshots: [],
    challenges: ["Aligning model weights, hardware tiers, and dependency pins"],
    outcomes: ["Status: Exploration"],
    repo_url: null,
    live_url: null,
    is_featured: true,
    is_published: true,
    is_verified: true,
    placeholder_note: null,
    sort_order: 6,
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
      "Combined local model inference, self-hosted automation (n8n), Python/FastAPI backends, and open-source tooling to replicate paid workflows locally.",
    tech_stack: ["Python", "FastAPI", "n8n", "PyTorch", "Hugging Face", "Self-Hosted"],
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
  { id: 1, name: "Python", category: "Programming Languages", description: "Hands-on Experience · Core language for enterprise backends, FastAPI services, and AI experimentation.", is_featured: true, is_published: true, related_project_slugs: ["government-enterprise-software-development", "fastapi-backend-development"] },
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
  { id: 16, name: "PyTorch", category: "Artificial Intelligence & Machine Learning", description: "Experimentation · Tensor computation, model loading, and precision handling.", is_featured: true, is_published: true, related_project_slugs: ["stable-video-diffusion-ai-video-generation"] },
  { id: 17, name: "Hugging Face", category: "Artificial Intelligence & Machine Learning", description: "Experimentation · Pretrained model ecosystem and inference workflows.", is_featured: true, is_published: true, related_project_slugs: ["hugging-face-spaces-ai-deployment"] },
  { id: 18, name: "Hugging Face Diffusers", category: "Artificial Intelligence & Machine Learning", description: "Experimentation · Diffusion pipelines and video generation inference.", is_featured: true, is_published: true, related_project_slugs: ["stable-video-diffusion-ai-video-generation"] },
  { id: 19, name: "Stable Video Diffusion", category: "Artificial Intelligence & Machine Learning", description: "Experimentation · Image-to-video generation and temporal autoencoder exploration.", is_featured: true, is_published: true, related_project_slugs: ["stable-video-diffusion-ai-video-generation"] },
  { id: 20, name: "Generative AI", category: "Artificial Intelligence & Machine Learning", description: "Experimentation · Exploring generative media and model inference pipelines.", is_featured: false, is_published: true, related_project_slugs: ["stable-video-diffusion-ai-video-generation"] },
  { id: 21, name: "Diffusion Models", category: "Artificial Intelligence & Machine Learning", description: "Experimentation · Studying denoising pipelines and frame generation.", is_featured: false, is_published: true, related_project_slugs: ["stable-video-diffusion-ai-video-generation"] },
  { id: 22, name: "Model Inference", category: "Artificial Intelligence & Machine Learning", description: "Experimentation · Running pretrained models and managing runtime precision.", is_featured: false, is_published: true, related_project_slugs: ["stable-video-diffusion-ai-video-generation"] },
  { id: 23, name: "Hugging Face Spaces", category: "AI Deployment & Infrastructure", description: "Currently Learning · Duplicating and deploying interactive AI applications.", is_featured: true, is_published: true, related_project_slugs: ["hugging-face-spaces-ai-deployment"] },
  { id: 24, name: "AI Model Deployment", category: "AI Deployment & Infrastructure", description: "Currently Learning · Packaging Python AI workflows for hosted environments.", is_featured: false, is_published: true, related_project_slugs: ["hugging-face-spaces-ai-deployment"] },
  { id: 25, name: "Python-based AI Applications", category: "AI Deployment & Infrastructure", description: "Experimentation · Building Python services around model inference.", is_featured: false, is_published: true, related_project_slugs: ["stable-video-diffusion-ai-video-generation", "hugging-face-spaces-ai-deployment"] },
  { id: 26, name: "RAG Pipelines", category: "Artificial Intelligence & Machine Learning", description: "Hands-on Experience · Document chunking, embeddings, vector retrieval, and grounded generation.", is_featured: true, is_published: true, related_project_slugs: ["rag-knowledge-systems"] },
  { id: 27, name: "n8n Automation", category: "AI Deployment & Infrastructure", description: "Hands-on Experience · Self-hosted workflow orchestration, webhooks, and API automation.", is_featured: true, is_published: true, related_project_slugs: ["n8n-workflow-automation"] },
  { id: 28, name: "Open-Source & Local AI", category: "AI Deployment & Infrastructure", description: "Hands-on Experience · Building local and open-source alternatives to paid AI/SaaS services.", is_featured: true, is_published: true, related_project_slugs: ["open-source-grok-bot", "open-source-local-alternatives"] },
  { id: 29, name: "MCP (Model Context Protocol)", category: "AI Deployment & Infrastructure", description: "Hands-on Experience · Building Streamable HTTP MCP servers with typed tools, resources, and prompts.", is_featured: true, is_published: true, related_project_slugs: ["mcp-servers-and-integrations"] },
  { id: 30, name: "Redux", category: "Frontend Development", description: "Technology Exploration · Predictable state management explored alongside React Native.", is_featured: false, is_published: true, related_project_slugs: [] },
  { id: 31, name: "Prometheus & Grafana", category: "AI Deployment & Infrastructure", description: "Learning / Roadmap · API monitoring metrics and observability dashboards.", is_featured: false, is_published: true, related_project_slugs: ["api-performance-monitoring-visualization"] },
  { id: 32, name: "Locust & Docker", category: "AI Deployment & Infrastructure", description: "Learning / Roadmap · Concurrent API load testing and containerized test environments.", is_featured: false, is_published: true, related_project_slugs: [] },
];

export const FALLBACK_BLOG: BlogPost[] = [
  {
    id: 1,
    slug: "full-cycle-enterprise-software-engineering",
    title: "Full-Cycle Software Engineering: From Client Requirements to Delivery",
    excerpt: "How structured discovery, analysis, architecture, testing, and deployment shape reliable enterprise software.",
    content_md: "## Beyond Writing Code\n\nDiscovery -> Analysis -> Architecture -> Development -> Testing -> Implementation -> Deployment -> Maintenance.",
    category: "Backend development",
    tags: ["SDLC", "Software Engineering", "Architecture"],
    reading_time_min: 4,
    is_published: true,
    published_at: "2026-12-01T10:00:00Z",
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
  return fetchJson<Experience[]>("/experience", FALLBACK_EXPERIENCE);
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
