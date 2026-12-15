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


async def seed_initial_data(db: AsyncSession) -> None:
    settings = get_settings()

    existing_profile = await db.get(Profile, 1)
    if existing_profile is None:
        db.add(
            Profile(
                id=1,
                name="Pranjal Shrivastava",
                headline="Software Engineer | Full-Stack Developer | AI Engineer",
                tagline=(
                    "I'm Pranjal Shrivastava, a Software Engineer focused on building reliable "
                    "software solutions, developing scalable backend systems, and exploring the "
                    "possibilities of Artificial Intelligence."
                ),
                bio=(
                    "I am a Software Engineer experienced in end-to-end software development across "
                    "the complete lifecycle — from understanding client requirements and business "
                    "problems to architecture, frontend and backend implementation, database-driven "
                    "operations, testing, deployment, and delivery. With enterprise experience in "
                    "government-sector software at Netlink alongside Python backend engineering with "
                    "FastAPI and hands-on experimentation in PyTorch, Diffusers, and Stable Video "
                    "Diffusion, I focus on solving real-world problems through reliable, scalable systems."
                ),
                location="India · Remote friendly",
                availability_status="Open to Software Engineering & AI Engineering Roles",
                availability_note=(
                    "I'm always interested in connecting with engineers, teams, and organizations "
                    "building meaningful technology."
                ),
                years_experience="Full-Cycle SDLC",
                email=settings.CONTACT_EMAIL,
                github_url="",
                linkedin_url="",
                youtube_url="",
                calendar_url="",
                resume_url="/api/v1/resume/download",
            )
        )

    existing_skills = (await db.execute(select(Skill.id).limit(1))).first()
    if existing_skills is None:
        skills_data = [
            # Programming Languages
            ("Python", "Programming Languages", "Hands-on Experience · Core language for enterprise backends, FastAPI services, and AI experimentation.", True, ["government-enterprise-software-development", "fastapi-backend-development", "stable-video-diffusion-ai-video-generation"]),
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
            # Artificial Intelligence & Machine Learning
            ("PyTorch", "Artificial Intelligence & Machine Learning", "Experimentation · Tensor computation, model loading, and precision handling.", True, ["stable-video-diffusion-ai-video-generation"]),
            ("Hugging Face", "Artificial Intelligence & Machine Learning", "Experimentation · Pretrained model ecosystem and inference workflows.", True, ["hugging-face-spaces-ai-deployment"]),
            ("Hugging Face Diffusers", "Artificial Intelligence & Machine Learning", "Experimentation · Diffusion pipelines and video generation inference.", True, ["stable-video-diffusion-ai-video-generation"]),
            ("Stable Video Diffusion", "Artificial Intelligence & Machine Learning", "Experimentation · Image-to-video generation and temporal autoencoder exploration.", True, ["stable-video-diffusion-ai-video-generation"]),
            ("Generative AI", "Artificial Intelligence & Machine Learning", "Experimentation · Exploring generative media and model inference pipelines.", False, ["stable-video-diffusion-ai-video-generation"]),
            ("Diffusion Models", "Artificial Intelligence & Machine Learning", "Experimentation · Studying denoising pipelines and frame generation.", False, ["stable-video-diffusion-ai-video-generation"]),
            ("Model Inference", "Artificial Intelligence & Machine Learning", "Experimentation · Running pretrained models and managing runtime precision.", False, ["stable-video-diffusion-ai-video-generation"]),
            # AI Deployment & Infrastructure
            ("Hugging Face Spaces", "AI Deployment & Infrastructure", "Currently Learning · Duplicating and deploying interactive AI applications.", True, ["hugging-face-spaces-ai-deployment"]),
            ("AI Model Deployment", "AI Deployment & Infrastructure", "Currently Learning · Packaging Python AI workflows for hosted environments.", False, ["hugging-face-spaces-ai-deployment"]),
            ("Python-based AI Applications", "AI Deployment & Infrastructure", "Experimentation · Building Python services around model inference.", False, ["stable-video-diffusion-ai-video-generation", "hugging-face-spaces-ai-deployment"]),
            ("RAG Pipelines", "Artificial Intelligence & Machine Learning", "Hands-on Experience · Document chunking, embeddings, vector retrieval, and grounded generation.", True, ["rag-knowledge-systems", "fastapi-ai-applications"]),
            ("n8n Automation", "AI Deployment & Infrastructure", "Hands-on Experience · Self-hosted workflow orchestration, webhooks, and API automation.", True, ["n8n-workflow-automation"]),
            ("Open-Source & Local AI", "AI Deployment & Infrastructure", "Hands-on Experience · Building local and open-source alternatives to paid AI/SaaS services.", True, ["open-source-grok-bot", "open-source-local-alternatives"]),
            ("MCP (Model Context Protocol)", "AI Deployment & Infrastructure", "Hands-on Experience · Building Streamable HTTP MCP servers with typed tools, resources, and prompts.", True, ["mcp-servers-and-integrations"]),
            ("Prometheus & Grafana", "AI Deployment & Infrastructure", "Learning / Roadmap · API monitoring metrics and observability dashboards.", False, ["api-performance-monitoring-visualization"]),
            ("Locust", "AI Deployment & Infrastructure", "Learning / Roadmap · Concurrent API load testing and throughput analysis.", False, ["api-load-testing-performance-analysis"]),
            ("Docker", "AI Deployment & Infrastructure", "Learning / Roadmap · Containerized backend and load-testing environments.", False, ["api-load-testing-performance-analysis"]),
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
                organization="Oodles · Editable Employment Record",
                period="Professional Experience (Details Pending)",
                location="India",
                summary=(
                    "Separate employment entry for Oodles. Project details, AI/ML technologies, "
                    "and specific client responsibilities can be updated directly in the Admin "
                    "console once verified."
                ),
                highlights=[
                    "Editable placeholder — awaiting verified Oodles project details and stack",
                ],
                skills=["Python", "Software Engineering"],
                is_verified=True,
                is_published=True,
                sort_order=2,
            ),
        ])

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
                slug="stable-video-diffusion-ai-video-generation",
                title="Stable Video Diffusion – AI Video Generation",
                category="Generative AI / Deep Learning",
                domain_label="Hands-on Experimentation · Generative AI",
                summary=(
                    "Exploring image-to-video generation using Stable Video Diffusion, PyTorch, "
                    "and Hugging Face Diffusers."
                ),
                problem_statement="Understanding how pretrained video diffusion pipelines run and manage GPU/CPU precision.",
                technical_solution=(
                    "Hands-on experimentation loading pretrained Stable Video Diffusion models via "
                    "Hugging Face Diffusers and PyTorch to inspect temporal autoencoder components "
                    "and generate video frames."
                ),
                tech_stack=["Python", "PyTorch", "Hugging Face Diffusers", "Stable Video Diffusion"],
                features=[
                    "Loading pretrained diffusion models",
                    "Understanding video-generation pipelines and model inference",
                    "Temporal autoencoder components and PyTorch precision handling",
                    "Generating AI video frames from conditioning images",
                ],
                screenshots=[],
                challenges=["Managing PyTorch tensor precision and memory constraints during inference"],
                outcomes=["Status: Hands-on Experimentation"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=5,
            ),
            Project(
                slug="hugging-face-spaces-ai-deployment",
                title="Hugging Face Spaces – AI Deployment",
                category="AI Engineering / Deployment",
                domain_label="Exploration · AI Deployment",
                summary=(
                    "Exploring AI application deployment through Hugging Face Spaces, including "
                    "understanding how existing AI applications can be duplicated and run in a "
                    "personal deployment environment."
                ),
                problem_statement="Packaging and running Python AI applications in reproducible hosted Spaces.",
                technical_solution=(
                    "Experimenting with Hugging Face Spaces environments, duplicating existing AI "
                    "apps, and configuring Python runtime dependencies for inference."
                ),
                tech_stack=["Python", "Hugging Face", "Hugging Face Spaces"],
                features=[
                    "Duplicating and configuring AI Spaces in a personal environment",
                    "Inspecting hosted Python inference workflows",
                ],
                screenshots=[],
                challenges=["Aligning model weights, hardware tiers, and dependency pins"],
                outcomes=["Status: Exploration"],
                is_featured=True,
                is_published=True,
                is_verified=True,
                sort_order=6,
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
                    "Combined local model inference, self-hosted automation (n8n), Python/FastAPI "
                    "backends, and open-source tooling to replicate paid workflows locally."
                ),
                tech_stack=["Python", "FastAPI", "n8n", "PyTorch", "Hugging Face", "Self-Hosted"],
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
                version="2026.2",
                is_active=True,
                content_text=(
                    "PRANJAL SHRIVASTAVA\n"
                    "Software Engineer | Full-Stack Developer | AI Engineer\n"
                    f"Contact: {settings.CONTACT_EMAIL}\n\n"
                    "SUMMARY\n"
                    "Software Engineer experienced in end-to-end software development across the "
                    "complete lifecycle, from client requirements and analysis to architecture, "
                    "development, testing, implementation, and deployment.\n\n"
                    "EXPERIENCE\n"
                    "- Software Engineer — Netlink (Enterprise Software Development | Government Projects): "
                    "Full-cycle SDLC using Python, JavaScript, Frappe Framework, MariaDB, and SQL.\n\n"
                    "TECHNICAL SKILLS\n"
                    "- Programming: Python, JavaScript\n"
                    "- Frontend: React.js, React Native, HTML, CSS\n"
                    "- Backend: FastAPI, Frappe Framework, REST APIs, JWT Authentication, Async Programming\n"
                    "- Databases: MariaDB, SQL, Firebase, NoSQL\n"
                    "- AI & ML (Experimentation): PyTorch, Hugging Face, Diffusers, Stable Video Diffusion\n"
                ),
            )
        )

    existing_blog = (await db.execute(select(BlogPost.id).limit(1))).first()
    if existing_blog is None:
        posts = [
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
                slug="exploring-stable-video-diffusion-with-pytorch",
                title="Notes on Exploring Stable Video Diffusion With PyTorch & Diffusers",
                excerpt="Hands-on notes on loading pretrained diffusion models, precision handling, and temporal autoencoders.",
                category="AI engineering",
                tags=["PyTorch", "Hugging Face", "Diffusers", "Generative AI"],
                reading_time_min=5,
                is_published=True,
                content_md=(
                    "## Model Loading & Precision\n\n"
                    "When running image-to-video pipelines with Hugging Face Diffusers, managing "
                    "PyTorch tensor precision (`float16` vs `float32`) is critical for memory "
                    "footprints and inference stability.\n\n"
                    "## Temporal Autoencoders\n\n"
                    "Unlike single-frame image diffusion, video generation introduces temporal "
                    "consistency layers to decode coherent frame sequences."
                ),
            ),
        ]
        db.add_all(posts)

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
