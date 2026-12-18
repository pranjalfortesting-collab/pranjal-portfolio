from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.portfolio import (
    BlogPost,
    Experience,
    FeatureFlag,
    KnowledgeDocument,
    Profile,
    Project,
    ResumeDocument,
    Skill,
)


HEADLINE = "Software Engineer | Applied AI & Integrations"
TAGLINE = "I build custom ERP software and connect AI services to business workflows through APIs, chatbots, and automation."
AVAILABILITY = "Open to software engineering and applied AI roles"
AI_RESUME_LINE = "- Applied AI & integrations: AI chatbots, RAG, REST APIs, n8n workflows, MCP"
APPLIED_SKILLS = [('AI integrations', 'Connect AI services to applications through Python and FastAPI.', ['fastapi-ai-applications', 'mcp-servers-and-integrations']), ('AI chatbots', 'Built an AI chatbot and a medical chatbot at Oodles.', ['open-source-grok-bot']), ('Workflow automation', 'Connect webhooks and APIs to automate business tasks.', ['n8n-workflow-automation']), ('Custom ERP', 'Worked with clients on ERP implementation and custom software at Oodles.', [])]
PROFILE_BIO = "At Netlink, I built software for government teams. At Oodles, I worked with clients to implement ERP systems from start to finish and develop custom ERP software. I then built AI features, including an AI chatbot and a medical chatbot. I also work with Python, FastAPI, and React."
OODLES = dict(
    organization="Oodles",
    period="Professional Experience",
    summary="At Oodles, I worked directly with clients on end-to-end ERP implementations and built custom ERP software. I then developed AI features, including an AI chatbot and a medical chatbot.",
    highlights=["Worked with clients from requirements gathering through ERP implementation.", "Developed custom ERP software around client workflows.", "Built AI features, an AI chatbot, and a medical chatbot."],
    skills=["ERP implementation", "Custom ERP development", "AI features", "Chatbots"],
)
RESUME_OODLES = (
    "- Software Engineer — Oodles: Implemented ERP systems end to end with clients, "
    "developed custom ERP software, and built AI features including an AI chatbot "
    "and a medical chatbot.\n\n"
)


async def seed_initial_data(db: AsyncSession) -> None:
    settings = get_settings()

    existing_profile = await db.get(Profile, 1)
    if existing_profile is None:
        db.add(
            Profile(
                id=1,
                name="Pranjal Shrivastava",
                headline=HEADLINE,
                tagline=TAGLINE,
                bio=PROFILE_BIO,
                location="India · Remote friendly",
                availability_status=AVAILABILITY,
                availability_note=(
                    "I'm always interested in connecting with engineers, teams, and organizations "
                    "building meaningful technology."
                ),
                years_experience="2+ Years",
                email=settings.CONTACT_EMAIL,
                github_url="",
                linkedin_url="https://www.linkedin.com/in/pranjal-shrivastava-683116256/",
                youtube_url="",
                calendar_url="",
                resume_url="/api/v1/resume/download",
            )
        )

    elif existing_profile.headline == "Software Engineer | Full-Stack Developer | AI Engineer":
        existing_profile.headline = HEADLINE
        if existing_profile.tagline.startswith("I'm Pranjal Shrivastava, a Software Engineer focused"):
            existing_profile.tagline = TAGLINE
        if existing_profile.availability_status == "Open to Software Engineering & AI Engineering Roles":
            existing_profile.availability_status = AVAILABILITY
    if existing_profile is not None:
        existing_profile.years_experience = "2+ Years"

    existing_skills = (await db.execute(select(Skill.id).limit(1))).first()
    if existing_skills is None:
        skills_data = [
            # Programming Languages
            ("Python", "Programming Languages", "Hands-on Experience · Core language for enterprise backends, FastAPI services, and AI integrations.", True, ["government-enterprise-software-development", "fastapi-backend-development"]),
            ("JavaScript", "Programming Languages", "Hands-on Experience · Full-stack web development, client logic, and React interfaces.", True, ["government-enterprise-software-development", "react-web-application"]),
            # Frontend Development
            ("React.js", "Frontend Development", "Hands-on Experience · Component-based UI architecture and modern web applications.", True, ["react-web-application"]),
            ("React Native", "Frontend Development", "Technology Exploration · Cross-platform mobile exploration with Redux and Firebase.", False, []),
            ("Redux", "Frontend Development", "Technology Exploration · Predictable state management explored alongside React Native.", False, []),
            ("HTML", "Frontend Development", "Hands-on Experience · Semantic markup and accessible document structure.", False, ["react-web-application"]),
            ("CSS", "Frontend Development", "Hands-on Experience · Responsive layout engineering and visual systems.", False, ["react-web-application"]),
            # Backend Development
            ("FastAPI", "Backend Development", "Currently Learning · High-performance RESTful APIs, Pydantic validation, and async endpoints.", True, ["fastapi-backend-development", "api-performance-monitoring-visualization"]),
            ("Frappe Framework", "Backend Development", "Hands-on Experience · Enterprise application development and server-side business logic.", True, ["government-enterprise-software-development"]),
            ("REST APIs", "Backend Development", "Hands-on Experience · Designing and integrating structured HTTP service contracts.", True, ["fastapi-backend-development", "government-enterprise-software-development"]),
            ("JWT Authentication", "Backend Development", "Currently Learning · Stateless token-based authentication and route protection.", False, ["fastapi-backend-development"]),
            ("Asynchronous Programming", "Backend Development", "Currently Learning · Non-blocking async I/O patterns in Python.", False, ["fastapi-backend-development"]),
            # Databases
            ("MariaDB", "Databases", "Hands-on Experience · Relational data modeling and enterprise database operations.", True, ["government-enterprise-software-development"]),
            ("SQL", "Databases", "Hands-on Experience · Complex queries, schema design, and data integrity.", True, ["government-enterprise-software-development"]),
            ("Firebase", "Databases", "Experimentation · Real-time cloud database and application backend services.", False, []),
            ("NoSQL", "Databases", "Experimentation · Document-oriented data modeling patterns.", False, []),
            ("RAG Pipelines", "Applied AI & Integrations", "Hands-on Experience · Document chunking, embeddings, vector retrieval, and grounded generation.", True, ["rag-knowledge-systems", "fastapi-ai-applications"]),
            ("n8n Automation", "Applied AI & Integrations", "Hands-on Experience · Self-hosted workflow orchestration, webhooks, and API automation.", True, ["n8n-workflow-automation"]),
            ("Open-Source & Local AI", "Applied AI & Integrations", "Hands-on Experience · Building local and open-source alternatives to paid AI/SaaS services.", True, ["open-source-grok-bot", "open-source-local-alternatives"]),
            ("MCP (Model Context Protocol)", "Applied AI & Integrations", "Hands-on Experience · Building Streamable HTTP MCP servers with typed tools, resources, and prompts.", True, ["mcp-servers-and-integrations"]),
            ("Prometheus & Grafana", "Backend tooling", "Learning / Roadmap · API monitoring metrics and observability dashboards.", False, ["api-performance-monitoring-visualization"]),
            ("Locust", "Backend tooling", "Learning / Roadmap · Concurrent API load testing and throughput analysis.", False, ["api-load-testing-performance-analysis"]),
            ("Docker", "Backend tooling", "Learning / Roadmap · Containerized backend and load-testing environments.", False, ["api-load-testing-performance-analysis"]),
        ]
        for name, category, desc, featured, slugs in skills_data:
            db.add(
                Skill(
                    name=name,
                    category=category,
                    description=desc,
                    is_featured=featured,
                    is_published=True,
                    related_project_slugs=slugs,
                )
            )

    # Retire model-focused seed content without deleting the underlying records.
    archived_projects = {"stable-video-diffusion-ai-video-generation", "hugging-face-spaces-ai-deployment"}
    archived_skills = {
        "PyTorch", "Hugging Face", "Hugging Face Diffusers", "Stable Video Diffusion",
        "Generative AI", "Diffusion Models", "Model Inference", "Hugging Face Spaces",
        "AI Model Deployment", "Python-based AI Applications",
    }
    skill_names = set()
    for skill in await db.scalars(select(Skill)):
        skill_names.add(skill.name)
        if skill.name in archived_skills:
            skill.is_published = False
            continue
        if skill.category in {"Artificial Intelligence & Machine Learning", "AI Deployment & Infrastructure"}:
            skill.category = (
                "Backend tooling" if skill.name in {"Prometheus & Grafana", "Locust", "Docker"}
                else "Applied AI & Integrations"
            )
        if skill.name == "Python":
            skill.description = skill.description.replace("AI experimentation", "AI integrations")
            skill.related_project_slugs = [
                slug for slug in skill.related_project_slugs if slug not in archived_projects
            ]
    for name, description, links in APPLIED_SKILLS:
        if name not in skill_names:
            db.add(Skill(
                name=name, category="Applied AI & Integrations",
                description=f"Hands-on Experience · {description}",
                is_featured=True, is_published=True, related_project_slugs=links,
            ))
    for project in await db.scalars(select(Project).where(
        Project.slug.in_(archived_projects | {"open-source-local-alternatives"})
    )):
        if project.slug in archived_projects:
            project.is_published = False
        else:
            project.tech_stack = [tech for tech in project.tech_stack if tech not in archived_skills]
            project.technical_solution = project.technical_solution.replace(
                "Combined local model inference", "Combined local AI services"
            )
    for post in await db.scalars(select(BlogPost).where(
        BlogPost.slug == "exploring-stable-video-diffusion-with-pytorch"
    )):
        post.is_published = False

    existing_exp = (await db.execute(select(Experience.id).limit(1))).first()
    if existing_exp is None:
        db.add_all([
            Experience(
                role="Software Engineer",
                organization="Netlink · Enterprise Software Development | Government Projects",
                period="Professional Experience",
                location="India",
                summary=(
                    "Worked as a Software Engineer at Netlink, contributing to the development "
                    "and delivery of enterprise-level software solutions for government-sector "
                    "clients across the complete software development lifecycle."
                ),
                highlights=[
                    "Client requirement gathering, communication, and requirement analysis",
                    "Translating business requirements into technical solutions and implementation plans",
                    "Backend application logic, frontend functionality, and MariaDB/SQL database operations",
                    "Debugging, testing, stakeholder collaboration, client feedback enhancements, and deployment",
                ],
                skills=["Python", "JavaScript", "Frappe Framework", "MariaDB", "SQL"],
                is_verified=True,
                is_published=True,
                sort_order=1,
            ),
            Experience(
                role="Software Engineer",
                location="India",
                **OODLES,
                is_verified=True,
                is_published=True,
                sort_order=2,
            ),
        ])

    else:
        # Upgrade only the original seed placeholder, preserving edited roles.
        placeholders = await db.scalars(select(Experience).where(
            Experience.organization == "Oodles · Editable Employment Record",
            Experience.summary.startswith("Separate employment entry for Oodles."),
        ))
        for role in placeholders:
            for key, value in OODLES.items():
                setattr(role, key, value)

    if existing_profile and existing_profile.bio == "I am a Software Engineer experienced in end-to-end software development across the complete lifecycle — from understanding client requirements and business problems to architecture, frontend and backend implementation, database-driven operations, testing, deployment, and delivery. With enterprise experience in government-sector software at Netlink alongside Python backend engineering with FastAPI and hands-on experimentation in PyTorch, Diffusers, and Stable Video Diffusion, I focus on solving real-world problems through reliable, scalable systems.":
        existing_profile.bio = PROFILE_BIO

    existing_gov = (
        await db.execute(
            select(Project).where(Project.slug == "government-enterprise-software-development")
        )
    ).scalar_one_or_none()
    if existing_gov is not None:
        existing_gov.title = "e-Nagarpalika 2.0 — Government Enterprise Software (Door-to-Door & Trade License)"
        existing_gov.summary = (
            "Primary government-sector project at Netlink: contributed to the e-Nagarpalika 2.0 "
            "municipal platform across two core modules—Door-to-Door and Trade License—covering "
            "the complete SDLC from client requirement gathering through testing and deployment."
        )
        existing_gov.technical_solution = (
            "Engineered full-cycle application logic, frontend workflows, and MariaDB/SQL database "
            "operations for the e-Nagarpalika 2.0 Door-to-Door and Trade License modules, including "
            "debugging, stakeholder feedback enhancements, and deployment support."
        )
        existing_gov.features = [
            "e-Nagarpalika 2.0 — Door-to-Door municipal workflow module",
            "e-Nagarpalika 2.0 — Trade License registration, renewal & management module",
            "Full-stack application logic, MariaDB/SQL operations, testing & deployment",
        ]
        existing_gov.outcomes = [
            "Primary Government Project · Delivered Door-to-Door and Trade License modules in e-Nagarpalika 2.0 across the complete SDLC"
        ]

    existing_proj = (await db.execute(select(Project.id).limit(1))).first()
    if existing_proj is None:
        projects = [
            Project(
                slug="government-enterprise-software-development",
                title="e-Nagarpalika 2.0 — Government Enterprise Software (Door-to-Door & Trade License)",
                category="Enterprise Software Engineering",
                domain_label="Primary Project · Government · Netlink",
                summary=(
                    "Primary government-sector project at Netlink: contributed to the e-Nagarpalika 2.0 "
                    "municipal platform across two core modules—Door-to-Door and Trade License—covering "
                    "the complete SDLC from client requirement gathering through testing and deployment."
                ),
                problem_statement=(
                    "Government municipal platforms like e-Nagarpalika 2.0 require reliable, auditable "
                    "workflows for Door-to-Door operations and Trade License processing."
                ),
                technical_solution=(
                    "Engineered full-cycle application logic, frontend workflows, and MariaDB/SQL database "
                    "operations for the e-Nagarpalika 2.0 Door-to-Door and Trade License modules, including "
                    "debugging, stakeholder feedback enhancements, and deployment support."
                ),
                tech_stack=["Python", "JavaScript", "Frappe Framework", "MariaDB", "SQL"],
                architecture_mermaid=(
                    "flowchart LR\n"
                    "  Req[Client Requirements] --> Analysis[Requirement Analysis]\n"
                    "  Analysis --> Arch[Architecture & Planning]\n"
                    "  Arch --> Dev[Door-to-Door & Trade License Modules]\n"
                    "  Dev --> Test[Testing]\n"
                    "  Test --> Deploy[Implementation & Deployment]\n"
                    "  Deploy --> Delivery[Client Delivery]"
                ),
                features=[
                    "e-Nagarpalika 2.0 — Door-to-Door municipal workflow module",
                    "e-Nagarpalika 2.0 — Trade License registration, renewal & management module",
                    "Full-stack application logic, MariaDB/SQL operations, testing & deployment",
                ],
                screenshots=[],
                challenges=["Aligning e-Nagarpalika 2.0 Door-to-Door & Trade License workflows with evolving government stakeholder requirements"],
                outcomes=["Primary Government Project · Delivered Door-to-Door and Trade License modules in e-Nagarpalika 2.0 across the complete SDLC"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=1,
            ),
            Project(
                slug="react-web-application",
                title="React Web Application",
                category="Frontend Development",
                domain_label="Previously Developed · Frontend",
                summary=(
                    "A React-based web application demonstrating component-based development and "
                    "modern frontend engineering."
                ),
                problem_statement="Building modular, maintainable user interfaces with reusable React components.",
                technical_solution=(
                    "Structured component-based frontend architecture using React.js and JavaScript. "
                    "(Project details remain editable until specific feature documentation is added.)"
                ),
                tech_stack=["React.js", "JavaScript"],
                features=["Component-based UI architecture (editable placeholder until features are provided)"],
                screenshots=[],
                challenges=["Maintaining clean component boundaries and responsive layout structure"],
                outcomes=["Status: Previously Developed"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                placeholder_note="Editable project record — specific application features can be updated in Admin.",
                sort_order=2,
            ),
            Project(
                slug="fastapi-backend-development",
                title="FastAPI Backend Development",
                category="Backend Engineering",
                domain_label="Learning / Development · Backend",
                summary=(
                    "A backend development project focused on building RESTful APIs using Python "
                    "and FastAPI, exploring structured request validation, authentication, "
                    "asynchronous endpoints, and API documentation."
                ),
                problem_statement="Designing type-safe, asynchronous Python REST APIs with clean validation and auth.",
                technical_solution=(
                    "Implemented RESTful endpoints using FastAPI and Pydantic schemas, JWT "
                    "authentication flows, async request handlers, and interactive OpenAPI docs."
                ),
                tech_stack=["Python", "FastAPI", "Pydantic", "JWT"],
                features=[
                    "Structured request and response validation with Pydantic",
                    "JWT authentication and protected route patterns",
                    "Asynchronous API endpoints and automatic OpenAPI documentation",
                ],
                screenshots=[],
                challenges=["Structuring clean async dependencies and token validation"],
                outcomes=["Status: Learning / Development"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=3,
            ),
            Project(
                slug="api-performance-monitoring-visualization",
                title="API Performance Monitoring & Visualization",
                category="Backend Monitoring / Data Visualization",
                domain_label="Learning / Exploration · Monitoring",
                summary=(
                    "An API monitoring concept designed to analyze backend performance, track "
                    "request success rates, and visualize API response times."
                ),
                problem_statement="Gaining clear visibility into API latency, failed requests, and success-rate trends.",
                technical_solution=(
                    "Exploring a Python and FastAPI monitoring pipeline paired with Matplotlib "
                    "to analyze request telemetry and render performance charts."
                ),
                tech_stack=["Python", "FastAPI", "Matplotlib"],
                features=[
                    "Request success-rate monitoring",
                    "Failed request tracking",
                    "API response-time analysis",
                    "Performance visualization and metrics dashboards",
                ],
                screenshots=[],
                challenges=["Aggregating latency percentiles and failure patterns cleanly"],
                outcomes=["Status: Learning / Exploration"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=4,
            ),
            Project(
                slug="rag-knowledge-systems",
                title="RAG Systems & Semantic Retrieval",
                category="AI Engineering / RAG",
                domain_label="AI Project · Grounded Retrieval",
                summary=(
                    "Built Retrieval-Augmented Generation (RAG) pipelines with document chunking, "
                    "embeddings, vector search, and grounded responses over custom knowledge bases."
                ),
                problem_statement="Standard LLMs hallucinate or lack private/domain-specific context.",
                technical_solution=(
                    "Implemented end-to-end RAG workflows in Python with chunking, embedding "
                    "generation, semantic retrieval, and source-cited answer synthesis."
                ),
                tech_stack=["Python", "FastAPI", "RAG", "Embeddings", "Vector Search"],
                features=[
                    "Document ingestion and overlapping chunking",
                    "Semantic vector retrieval with metadata filtering",
                    "Grounded responses with source references",
                ],
                screenshots=[],
                challenges=["Balancing retrieval precision with context window limits"],
                outcomes=["Status: Active AI Project"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=7,
            ),
            Project(
                slug="n8n-workflow-automation",
                title="n8n Workflow Automation Pipelines",
                category="Automation / Integrations",
                domain_label="Automation · n8n",
                summary=(
                    "Automated multi-step business, notification, and AI workflows using self-hosted "
                    "n8n, webhooks, scheduled triggers, and REST API integrations."
                ),
                problem_statement="Repetitive manual tasks across APIs, webhooks, and notifications slow down operations.",
                technical_solution=(
                    "Designed modular n8n workflows connecting HTTP APIs, webhooks, Python/AI "
                    "endpoints, and conditional branching for reliable background automation."
                ),
                tech_stack=["n8n", "Webhooks", "REST APIs", "Python", "Automation"],
                features=[
                    "Event-driven webhook and scheduled workflow triggers",
                    "API-to-API data transformation and routing",
                    "AI-assisted automation nodes and error handling",
                ],
                screenshots=[],
                challenges=["Handling retries, rate limits, and idempotency across external APIs"],
                outcomes=["Status: Active Automation Work"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=8,
            ),
            Project(
                slug="open-source-grok-bot",
                title="Open-Source Grok Bot",
                category="AI Engineering / Bots",
                domain_label="Open Source · AI Bot",
                summary=(
                    "An open-source Grok-style conversational AI bot built for fast, interactive "
                    "responses, tool/prompt workflows, and extensible integration."
                ),
                problem_statement="Proprietary chat bots lock users into closed ecosystems and recurring fees.",
                technical_solution=(
                    "Built an open-source bot architecture in Python supporting configurable LLM "
                    "backends, streaming responses, and clean command/prompt handling."
                ),
                tech_stack=["Python", "LLM APIs", "Async IO", "Open Source"],
                features=[
                    "Configurable model backend and system persona",
                    "Conversational context and streaming output",
                    "Open-source and self-hostable architecture",
                ],
                screenshots=[],
                challenges=["Keeping response latency low while managing conversation context"],
                outcomes=["Status: Open-Source AI Project"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=9,
            ),
            Project(
                slug="open-source-local-alternatives",
                title="Open-Source & Local Alternatives to Paid Services",
                category="Self-Hosted / Local AI & Tools",
                domain_label="Open Source · Local-First",
                summary=(
                    "Building and self-hosting open-source, local-first alternatives to popular paid "
                    "AI and developer SaaS services with full data privacy and zero subscription lock-in."
                ),
                problem_statement="Paid SaaS and AI tools create recurring costs, rate limits, and privacy trade-offs.",
                technical_solution=(
                    "Combined local AI services, self-hosted automation (n8n), Python/FastAPI "
                    "backends, and open-source tooling to replicate paid workflows locally."
                ),
                tech_stack=["Python", "FastAPI", "n8n", "Self-Hosted"],
                features=[
                    "Local-first execution with full data ownership",
                    "Zero mandatory paid API dependencies",
                    "Modular Python and open-source service replacements",
                ],
                screenshots=[],
                challenges=["Optimizing resource usage on local/consumer hardware"],
                outcomes=["Status: Ongoing Open-Source Initiative"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=10,
            ),
            Project(
                slug="mcp-servers-and-integrations",
                title="MCP Servers & AI Tool Protocols",
                category="MCP / AI Infrastructure",
                domain_label="AI Infrastructure · MCP",
                summary=(
                    "Designed and built Model Context Protocol (MCP) servers using the official "
                    "Python SDK and FastMCP over Streamable HTTP, exposing structured read-only "
                    "tools, resources, and reusable prompts for AI agents."
                ),
                problem_statement="AI assistants need safe, standardized access to structured tools and data without shell/filesystem exposure.",
                technical_solution=(
                    "Implemented Streamable HTTP MCP servers in Python with Pydantic input "
                    "validation, sliding-window rate limiting, optional bearer authentication, and "
                    "strictly read-only public tool boundaries."
                ),
                tech_stack=["Python", "MCP SDK", "FastMCP", "Streamable HTTP", "Pydantic"],
                features=[
                    "Structured Pydantic tool schemas & input validation",
                    "MCP resources and reusable prompt templates",
                    "Rate limiting and read-only security boundaries",
                ],
                screenshots=[],
                challenges=["Enforcing strict read-only boundaries and transport reliability"],
                outcomes=["Status: Active MCP Engineering"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=11,
            ),
            Project(
                slug="fastapi-ai-applications",
                title="FastAPI AI & Streaming Applications",
                category="AI Engineering / FastAPI",
                domain_label="AI Backend · FastAPI",
                summary=(
                    "Built production-ready FastAPI AI backends featuring SSE token streaming, "
                    "provider-independent LLM adapters, RAG retrieval, prompt-injection guards, "
                    "and deterministic search fallbacks."
                ),
                problem_statement="AI web apps need low-latency streaming, cost monitoring, and graceful fallbacks when keys are absent.",
                technical_solution=(
                    "Architected async FastAPI services with SQLAlchemy, SSE streaming endpoints, "
                    "daily token quota tracking, and zero-key deterministic retrieval fallbacks."
                ),
                tech_stack=["Python", "FastAPI", "SSE", "RAG", "SQLAlchemy", "PostgreSQL"],
                features=[
                    "Real-time Server-Sent Events (SSE) AI streaming",
                    "Provider-independent LLM + deterministic fallback",
                    "Prompt-injection boundaries and token/cost logging",
                ],
                screenshots=[],
                challenges=["Handling streaming errors and untrusted retrieved context safely"],
                outcomes=["Status: Active AI Backend Work"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=12,
            ),
            Project(
                slug="api-load-testing-performance-analysis",
                title="API Load Testing & Performance Analysis",
                category="Performance Engineering",
                domain_label="Explored / Roadmap · Load Testing",
                summary=(
                    "Proposed FastAPI performance engineering project exploring concurrent request "
                    "simulation, throughput measurement, and scalability analysis with Locust and Docker."
                ),
                problem_statement="Evaluating how async Python APIs behave under concurrent load.",
                technical_solution=(
                    "Explored Locust load-testing scripts, response-time percentile analysis, and "
                    "Dockerized FastAPI test environments."
                ),
                tech_stack=["Python", "FastAPI", "Locust", "Docker"],
                features=[
                    "Simulating concurrent API requests",
                    "Measuring throughput and analyzing response times",
                    "Evaluating API scalability",
                ],
                screenshots=[],
                challenges=["Isolating bottlenecks between database I/O and serialization"],
                outcomes=["Status: Explored / Learning Roadmap"],
                is_featured=False,
                is_published=True,
                is_verified=True,
                sort_order=13,
            ),
        ]
        db.add_all(projects)

    existing_resume = (await db.execute(select(ResumeDocument.id).limit(1))).first()
    if existing_resume is None:
        db.add(
            ResumeDocument(
                title="Pranjal Shrivastava — Software Engineer Resume",
                filename="pranjal_shrivastava_resume.txt",
                version="2026.4",
                is_active=True,
                content_text=(
                    "PRANJAL SHRIVASTAVA\n"
                    f"{HEADLINE}\n"
                    f"Contact: {settings.CONTACT_EMAIL}\n\n"
                    "SUMMARY\n"
                    "Software Engineer experienced in end-to-end software development across the "
                    "complete lifecycle, from client requirements and analysis to architecture, "
                    "development, testing, implementation, and deployment.\n\n"
                    "EXPERIENCE\n"
                    "- Software Engineer — Netlink (Enterprise Software Development | Government Projects): "
                    "Full-cycle SDLC using Python, JavaScript, Frappe Framework, MariaDB, and SQL.\n\n"
                    f"{RESUME_OODLES}TECHNICAL SKILLS\n"
                    "- Programming: Python, JavaScript\n"
                    "- Frontend: React.js, React Native, HTML, CSS\n"
                    "- Backend: FastAPI, Frappe Framework, REST APIs, JWT Authentication, Async Programming\n"
                    "- Databases: MariaDB, SQL, Firebase, NoSQL\n"
                    f"{AI_RESUME_LINE}\n"
                ),
            )
        )

    else:
        resumes = await db.scalars(select(ResumeDocument).where(
            ResumeDocument.filename == "pranjal_shrivastava_resume.txt",
            ResumeDocument.version.in_(["2026.2", "2026.3"]),
        ))
        for resume in resumes:
            if "Oodles" not in resume.content_text and "TECHNICAL SKILLS" in resume.content_text:
                resume.content_text = resume.content_text.replace(
                    "TECHNICAL SKILLS", RESUME_OODLES + "TECHNICAL SKILLS", 1
                )
            resume.content_text = resume.content_text.replace(
                "Software Engineer | Full-Stack Developer | AI Engineer", HEADLINE
            ).replace(
                "- AI & ML (Experimentation): PyTorch, Hugging Face, Diffusers, Stable Video Diffusion",
                AI_RESUME_LINE,
            )
            resume.version = "2026.4"

    await db.execute(
        delete(BlogPost).where(
            BlogPost.slug == "multi-provider-llm-key-rotation-and-rate-limits"
        )
    )
    existing_blogs = {
        b.slug: b
        for b in (await db.execute(select(BlogPost))).scalars().all()
    }
    seed_posts = [
        BlogPost(
            slug="full-cycle-enterprise-software-engineering",
            title="Full-Cycle Software Engineering: From Client Requirements to Delivery",
            excerpt="A practical walkthrough of how discovery, analysis, architecture, testing, and deployment work together to ship reliable enterprise software.",
            category="Backend development",
            tags=["SDLC", "Software Engineering", "Architecture"],
            reading_time_min=6,
            is_published=True,
            content_md=(
                "## Why Most Software Projects Struggle\n\n"
                "Most software failures do not happen because of a syntax bug—they happen because "
                "the team started coding before understanding the real operational workflow. "
                "When requirements are unclear, developers build features nobody uses while missing "
                "the edge cases that break daily work.\n\n"
                "## How Full-Cycle Engineering Works\n\n"
                "- **1. Discovery & Listening:** Talk directly with the people using the system every day to find where time is wasted.\n"
                "- **2. Technical Analysis:** Turn business rules into clear data models, permissions, and validation checks.\n"
                "- **3. Build & Database Design:** Write clean backend logic and SQL queries that keep records consistent.\n"
                "- **4. Testing & Client Feedback:** Test real scenarios early, refine based on feedback, and deploy smoothly.\n\n"
                "## What to Do Next\n\n"
                "Before writing code on your next project, write a one-page list of user roles, "
                "core workflows, and failure cases. If you are looking for an engineer who handles "
                "requirements through production delivery, reach out via the Contact page."
            ),
        ),
        BlogPost(
            slug="end-to-end-erp-implementations-and-custom-workflows",
            title="End-to-End ERP Implementations & Custom Business Workflows",
            excerpt="How I work with clients from requirement gathering through custom ERP modules, database operations, and production rollout.",
            category="ERP & Integrations",
            tags=["ERP", "Custom Software", "SQL", "SDLC"],
            reading_time_min=6,
            is_published=True,
            content_md=(
                "## Why Off-the-Shelf ERP Needs Customization\n\n"
                "Every business has its own approval steps, billing rules, and reporting formats. "
                "Standard ERP screens often force teams to keep side spreadsheets—which defeats the "
                "purpose of an integrated system.\n\n"
                "## My Step-by-Step Implementation Process\n\n"
                "- **Requirement Gathering:** Map out how data moves from intake to approval and reporting.\n"
                "- **Custom ERP Development:** Build tailored workflows, automated validations, and role-based views around how the client actually works.\n"
                "- **Database & Reporting:** Ensure SQL/MariaDB tables stay fast, accurate, and auditable.\n"
                "- **Rollout & Iteration:** Train users, fix edge cases quickly, and ship improvements based on real feedback.\n\n"
                "## What to Do Next\n\n"
                "Identify the one manual spreadsheet your team still relies on alongside your ERP—that "
                "is usually the highest-value workflow to automate first."
            ),
        ),
        BlogPost(
            slug="building-ai-and-medical-chatbots-with-rag",
            title="Building Production AI & Medical Chatbots with RAG",
            excerpt="How retrieval-augmented generation (RAG) keeps AI chatbots accurate, grounded in verified records, and safe from hallucinations.",
            category="Applied AI",
            tags=["RAG", "FastAPI", "Chatbots", "Python"],
            reading_time_min=6,
            is_published=True,
            content_md=(
                "## The Problem with Generic AI Chatbots\n\n"
                "A standard language model guesses answers from general training data. In business "
                "or medical workflows, guessing is dangerous—users need answers grounded strictly "
                "in verified documents and approved knowledge.\n\n"
                "## How RAG Solves It\n\n"
                "- **Step 1 — Chunk & Index:** Break verified documents into small, focused sections and store searchable vectors.\n"
                "- **Step 2 — Retrieve First:** When a user asks a question, fetch only the most relevant verified chunks.\n"
                "- **Step 3 — Grounded Response:** Instruct the model to answer strictly from those chunks and cite sources.\n"
                "- **Step 4 — Safety & Fallbacks:** Block prompt-injection attempts and fall back cleanly if an external AI service is unavailable.\n\n"
                "## What to Do Next\n\n"
                "Try **Ask AI** right here on this site to see RAG retrieval in action, or upload clean "
                "documentation before connecting any AI assistant to your team."
            ),
        ),
        BlogPost(
            slug="connecting-ai-agents-with-mcp-and-apis",
            title="Connecting AI Agents to Business Systems via MCP & APIs",
            excerpt="Bridging FastAPI backends, automation workflows, and Model Context Protocol (MCP) servers for practical AI integrations.",
            category="AI Integrations",
            tags=["MCP", "n8n", "FastAPI", "Automation"],
            reading_time_min=5,
            is_published=True,
            content_md=(
                "## Moving Beyond Standalone Chat\n\n"
                "An AI assistant becomes genuinely useful when it can read live project data, "
                "check status, and trigger safe backend workflows instead of just answering static text.\n\n"
                "## How I Connect AI to Existing Software\n\n"
                "- **Typed REST APIs (FastAPI):** Expose clean, validated endpoints so every action follows business rules.\n"
                "- **MCP Servers:** Give AI clients structured read/search tools without ever exposing raw database credentials.\n"
                "- **Workflow Automation:** Trigger notifications, summaries, and updates reliably across tools.\n\n"
                "## What to Do Next\n\n"
                "Start by wrapping one read-only workflow (like searching tickets or project records) "
                "behind a clean API before letting AI trigger write actions."
            ),
        ),
        BlogPost(
            slug="government-enterprise-software-reliability",
            title="Building Reliable Enterprise Software for Government Teams",
            excerpt="Lessons from building mission-critical government applications: clear requirements, strong database integrity, and disciplined testing.",
            category="Enterprise Systems",
            tags=["Government", "Enterprise", "MariaDB", "Testing"],
            reading_time_min=5,
            is_published=True,
            content_md=(
                "## What Changes in Government Projects\n\n"
                "Government and public-sector systems serve large teams with strict compliance, "
                "auditability, and uptime expectations. Every form, status change, and database "
                "record must remain accurate over years.\n\n"
                "## Core Practices That Keep Systems Stable\n\n"
                "- **Clear Requirement Sign-Off:** Document every rule with stakeholders before building.\n"
                "- **Strict Database Operations:** Use normalized MariaDB/SQL schemas and careful validation so bad data never enters.\n"
                "- **Thorough Debugging & Testing:** Reproduce issues methodically and verify fixes across the full SDLC.\n\n"
                "## What to Do Next\n\n"
                "Audit your most critical forms and reports for missing validation rules—catching "
                "bad input at the boundary saves hours of manual data cleanup later."
            ),
        ),
        BlogPost(
            slug="python-fastapi-and-react-architecture",
            title="How I Structure FastAPI + React Apps for Speed & Clarity",
            excerpt="A clear blueprint for pairing Python/FastAPI backends with modern React/Next.js frontends without over-engineering.",
            category="Full-Stack",
            tags=["Python", "FastAPI", "React", "Architecture"],
            reading_time_min=5,
            is_published=True,
            content_md=(
                "## Why FastAPI + React Works So Well\n\n"
                "FastAPI gives you async Python performance, automatic OpenAPI docs, and strict "
                "Pydantic data validation, while React/Next.js delivers fast, interactive user interfaces.\n\n"
                "## My Go-To Structure\n\n"
                "- **Clear API Contracts:** Define request and response schemas once in Pydantic so frontend types stay predictable.\n"
                "- **Service Layer Separation:** Keep routes thin and put business logic, RAG, and DB queries in dedicated services.\n"
                "- **Graceful Fallbacks:** Design the frontend with fallback states so the UI stays usable even if an API wakes from cold start.\n\n"
                "## What to Do Next\n\n"
                "Explore the **Projects** and **Skills 3D** sections on this site to see how these "
                "pieces work together in production."
            ),
        ),
    ]
    for post in seed_posts:
        existing = existing_blogs.get(post.slug)
        if existing is None:
            db.add(post)
        else:
            existing.title = post.title
            existing.excerpt = post.excerpt
            existing.category = post.category
            existing.tags = post.tags
            existing.reading_time_min = post.reading_time_min
            existing.content_md = post.content_md
            existing.is_published = post.is_published

    existing_kdocs = {
        d.title: d
        for d in (await db.execute(select(KnowledgeDocument))).scalars().all()
    }
    seed_kdocs = [
        KnowledgeDocument(
            title="Verified Career Summary & 2+ Years Experience",
            category="experience",
            is_active=True,
            content_text=(
                "Pranjal Shrivastava is a Backend Software Developer based in Gurugram, India with over 2 years "
                "of experience (Feb 2024 - Present) designing, developing, and maintaining enterprise ERP and "
                "Python backend solutions. "
                "Work History: "
                "1) Oodles Technologies (Mar 2026 - Present) — Backend Software Developer: Customized ERPNext "
                "applications using the Frappe Framework (custom DocTypes, validations, server/client scripts), "
                "built scalable RESTful APIs, integrated third-party APIs and LLMs/AI assistants, implemented "
                "RBAC, approval workflows, dynamic MIS reports (PDF/Excel), complex SQL queries, data migrations, "
                "and production support. "
                "2) Netlink Software Group America Inc. (Sep 2024 - Mar 2026) — Software Developer: Built enterprise "
                "Frappe/ERPNext applications, Urban Local Body (ULB) revenue & e-Nagarpalika 2.0 modules, "
                "multi-level approval workflows, role-based access control, dynamic MIS reports (PDF/Excel), "
                "and Trade License workflows with QR-code and digitally signed certificates. "
                "3) Netlink Software Group America Inc. (Feb 2024 - Sep 2024) — Trainee Intern (6+ months): "
                "Frappe Framework & ERPNext customization, custom DocTypes, workflows, reports, QA, and deployment."
            ),
        ),
        KnowledgeDocument(
            title="e-Nagarpalika 2.0 — ULB Door-to-Door & Trade License Details",
            category="project",
            is_active=True,
            content_text=(
                "Urban Local Body (ULB) Revenue & Solid Waste Management System (e-Nagarpalika 2.0, 12+ months): "
                "Developed and customized ERPNext/Frappe modules for Door-to-Door (D2D) waste collection and ULB "
                "revenue operations. Built end-to-end workflows for demand generation, demand modification, billing, "
                "payment collection, receipt generation, and freeze/unfreeze mechanisms with full audit tracking. "
                "Trade License Module: Engineered application processing, verification, multi-level approval, and "
                "automated certificate generation embedded with QR codes and secure digital signatures, plus "
                "custom MIS reports with advanced filtering, pagination, and PDF/Excel export."
            ),
        ),
    ]
    for kdoc in seed_kdocs:
        existing = existing_kdocs.get(kdoc.title)
        if existing is None:
            db.add(kdoc)
        else:
            existing.category = kdoc.category
            existing.content_text = kdoc.content_text
            existing.is_active = True

    existing_flags = (await db.execute(select(FeatureFlag.key).limit(1))).first()
    if existing_flags is None:
        flags = [
            FeatureFlag(key="ai_assistant_enabled", enabled=True, description="Enable Ask Pranjal AI assistant"),
            FeatureFlag(key="recruiter_workspace_enabled", enabled=True, description="Enable AI Recruiter JD matcher"),
            FeatureFlag(key="webgl_3d_hero_enabled", enabled=True, description="Enable interactive 3D hero scene"),
            FeatureFlag(key="terminal_enabled", enabled=True, description="Enable interactive developer terminal"),
            FeatureFlag(key="labs_playground_enabled", enabled=True, description="Enable developer playground labs"),
            FeatureFlag(key="blog_enabled", enabled=True, description="Enable technical blog"),
        ]
        db.add_all(flags)

    await db.commit()
