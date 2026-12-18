from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.portfolio import (
    BlogPost,
    Experience,
    FeatureFlag,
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
                years_experience="Full-Cycle SDLC",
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

    existing_proj = (await db.execute(select(Project.id).limit(1))).first()
    if existing_proj is None:
        projects = [
            Project(
                slug="government-enterprise-software-development",
                title="Government Enterprise Software Development",
                category="Enterprise Software Engineering",
                domain_label="Professional Experience · Netlink",
                summary=(
                    "Contributed to government-sector enterprise software development at Netlink, "
                    "participating in the complete development lifecycle, including client requirement "
                    "understanding, technical implementation, application development, testing, and deployment."
                ),
                problem_statement=(
                    "Government-sector enterprise workflows require reliable, auditable software "
                    "translated accurately from complex stakeholder and operational requirements."
                ),
                technical_solution=(
                    "Executed full-cycle software engineering across requirement analysis, "
                    "implementation planning, backend and frontend development, MariaDB/SQL database "
                    "operations, testing, and deployment support."
                ),
                tech_stack=["Python", "JavaScript", "Frappe Framework", "MariaDB", "SQL"],
                architecture_mermaid=(
                    "flowchart LR\n"
                    "  Req[Client Requirements] --> Analysis[Requirement Analysis]\n"
                    "  Analysis --> Arch[Architecture & Planning]\n"
                    "  Arch --> Dev[Development]\n"
                    "  Dev --> Test[Testing]\n"
                    "  Test --> Deploy[Implementation & Deployment]\n"
                    "  Deploy --> Delivery[Client Delivery]"
                ),
                features=[
                    "Client requirement gathering and technical translation",
                    "Full-stack application logic and MariaDB/SQL database operations",
                    "Testing, stakeholder feedback integration, and deployment support",
                ],
                screenshots=[],
                challenges=["Aligning enterprise technical implementations with evolving stakeholder requirements"],
                outcomes=["Status: Professional Experience · Contributed across the complete SDLC at Netlink"],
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

    existing_blog_slugs = set((await db.execute(select(BlogPost.slug))).scalars().all())
    seed_posts = [
        BlogPost(
            slug="full-cycle-enterprise-software-engineering",
            title="Full-Cycle Software Engineering: From Client Requirements to Delivery",
            excerpt="How structured discovery, analysis, architecture, testing, and deployment shape reliable enterprise software.",
            category="Backend development",
            tags=["SDLC", "Software Engineering", "Architecture"],
            reading_time_min=4,
            is_published=True,
            content_md=(
                "## Beyond Writing Code\n\n"
                "Enterprise software engineering begins long before an editor is opened. "
                "Understanding client workflows, edge cases, and data integrity constraints "
                "determines whether a system survives real-world adoption.\n\n"
                "## The 8-Stage Lifecycle\n\n"
                "Discovery -> Analysis -> Architecture -> Development -> Testing -> "
                "Implementation -> Deployment -> Maintenance keeps every feature traceable "
                "to a real operational requirement."
            ),
        ),
        BlogPost(
            slug="end-to-end-erp-implementations-and-custom-workflows",
            title="End-to-End ERP Implementations & Custom Business Workflows",
            excerpt="How I work with clients from requirement gathering through custom ERP modules, database operations, and production rollout.",
            category="ERP & Integrations",
            tags=["ERP", "Custom Software", "SQL", "SDLC"],
            reading_time_min=5,
            is_published=True,
            content_md=(
                "## Translating Operations into Software\n\n"
                "Every organization runs on slightly different approval chains, billing rules, "
                "and reporting needs. Off-the-shelf ERP defaults rarely fit out of the box.\n\n"
                "## My Implementation Workflow\n\n"
                "- **Requirement Discovery:** Sit with stakeholders to map daily operations and bottlenecks.\n"
                "- **Custom ERP Modules:** Build tailored backend logic, validations, and clean UI screens.\n"
                "- **Database Integrity:** Design reliable SQL/MariaDB operations and clean migrations.\n"
                "- **Testing & Enhancements:** Iterate directly on client feedback through deployment."
            ),
        ),
        BlogPost(
            slug="building-ai-and-medical-chatbots-with-rag",
            title="Building Production AI & Medical Chatbots with RAG",
            excerpt="Designing retrieval-augmented chatbots with strict grounding, prompt-injection guardrails, and zero-cost local embeddings.",
            category="Applied AI",
            tags=["RAG", "FastAPI", "Chatbots", "Python"],
            reading_time_min=5,
            is_published=True,
            content_md=(
                "## Grounding Answers in Verified Data\n\n"
                "In domains like enterprise workflows and medical Q&A, hallucinating facts is unacceptable. "
                "Retrieval-Augmented Generation (RAG) ensures the model only answers from indexed records.\n\n"
                "## Key Architecture Choices\n\n"
                "- **Compact Chunking:** Split documents into focused chunks so only relevant context enters the prompt.\n"
                "- **Local Hash Embeddings:** Use deterministic L2-normalized vectors for zero-token retrieval.\n"
                "- **Guardrails & Fallback:** Detect prompt-injection patterns and fall back to verified excerpts if LLM quotas run out."
            ),
        ),
        BlogPost(
            slug="multi-provider-llm-key-rotation-and-rate-limits",
            title="Designing Multi-Provider LLM Key Rotation (OpenRouter + NVIDIA)",
            excerpt="How to rotate API keys across providers with 25-hour cooldowns, guest rate limits, and strict token budgets.",
            category="Backend & AI",
            tags=["FastAPI", "OpenRouter", "NVIDIA", "Rate Limiting"],
            reading_time_min=4,
            is_published=True,
            content_md=(
                "## Keeping Free & Low-Cost AI Reliable\n\n"
                "When running public AI features, a single API key can hit rate limits or daily quotas quickly.\n\n"
                "## How the Router Protects Uptime\n\n"
                "- **Round-Robin KeyPool:** Rotates across multiple OpenRouter keys and falls back to NVIDIA NIM models.\n"
                "- **25-Hour Cooldown:** Any key returning `401`, `402`, `403`, or `429` is paused automatically.\n"
                "- **Guest vs. Admin Limits:** Strict per-IP daily limits and `max_tokens` caps prevent one visitor from exhausting shared quota."
            ),
        ),
        BlogPost(
            slug="connecting-ai-agents-with-mcp-and-apis",
            title="Connecting AI Agents to Business Systems via MCP & APIs",
            excerpt="Bridging FastAPI backends, automation workflows, and Model Context Protocol (MCP) servers for real-world integrations.",
            category="AI Integrations",
            tags=["MCP", "n8n", "FastAPI", "Automation"],
            reading_time_min=4,
            is_published=True,
            content_md=(
                "## From Chatbots to Connected Workflows\n\n"
                "AI becomes genuinely useful when it can safely read structured data and trigger real backend actions.\n\n"
                "## Integration Patterns I Use\n\n"
                "- **Clean REST Contracts:** FastAPI endpoints with Pydantic validation as the single source of truth.\n"
                "- **MCP Servers:** Expose read/search tools to AI assistants without leaking database credentials.\n"
                "- **Workflow Automation:** Connect webhooks and scheduled jobs (such as n8n) to ERP and notification pipelines."
            ),
        ),
    ]
    missing_posts = [p for p in seed_posts if p.slug not in existing_blog_slugs]
    if missing_posts:
        db.add_all(missing_posts)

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
