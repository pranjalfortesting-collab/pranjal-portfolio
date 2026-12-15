from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    headline: str
    tagline: str
    bio: str
    location: str
    availability_status: str
    availability_note: str
    years_experience: str
    email: str
    github_url: str
    linkedin_url: str
    youtube_url: str
    calendar_url: str
    resume_url: str


class ProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    headline: Optional[str] = Field(None, min_length=2, max_length=240)
    tagline: Optional[str] = Field(None, min_length=2, max_length=500)
    bio: Optional[str] = None
    location: Optional[str] = None
    availability_status: Optional[str] = None
    availability_note: Optional[str] = None
    years_experience: Optional[str] = None
    email: Optional[EmailStr] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    youtube_url: Optional[str] = None
    calendar_url: Optional[str] = None


class SkillOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    category: str
    description: str
    is_featured: bool
    is_published: bool
    related_project_slugs: List[str]


class SkillCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    category: str = Field(..., min_length=2, max_length=80)
    description: str = Field("", max_length=300)
    is_featured: bool = False
    is_published: bool = True
    related_project_slugs: List[str] = Field(default_factory=list)


class ExperienceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    organization: str
    period: str
    location: str
    summary: str
    highlights: List[str]
    skills: List[str]
    is_verified: bool
    is_published: bool
    sort_order: int


class ExperienceCreate(BaseModel):
    role: str = Field(..., min_length=2, max_length=160)
    organization: str = Field(..., min_length=2, max_length=160)
    period: str = Field(..., min_length=2, max_length=80)
    location: str = "India · Remote friendly"
    summary: str = Field(..., min_length=5)
    highlights: List[str] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    is_verified: bool = True
    is_published: bool = True
    sort_order: int = 0


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    category: str
    domain_label: str
    summary: str
    problem_statement: str
    technical_solution: str
    tech_stack: List[str]
    architecture_mermaid: str
    features: List[str]
    screenshots: List[Dict[str, str]]
    challenges: List[str]
    outcomes: List[str]
    repo_url: Optional[str]
    live_url: Optional[str]
    is_featured: bool
    is_published: bool
    is_verified: bool
    placeholder_note: Optional[str]
    sort_order: int


class ProjectCreate(BaseModel):
    slug: str = Field(..., min_length=2, max_length=140, pattern=r"^[a-z0-9-]+$")
    title: str = Field(..., min_length=2, max_length=200)
    category: str = Field(..., min_length=2, max_length=80)
    domain_label: str = Field(..., min_length=2, max_length=120)
    summary: str = Field(..., min_length=5)
    problem_statement: str = Field(..., min_length=5)
    technical_solution: str = Field(..., min_length=5)
    tech_stack: List[str] = Field(default_factory=list)
    architecture_mermaid: str = ""
    features: List[str] = Field(default_factory=list)
    screenshots: List[Dict[str, str]] = Field(default_factory=list)
    challenges: List[str] = Field(default_factory=list)
    outcomes: List[str] = Field(default_factory=list)
    repo_url: Optional[str] = None
    live_url: Optional[str] = None
    is_featured: bool = False
    is_published: bool = True
    is_verified: bool = True
    placeholder_note: Optional[str] = None
    sort_order: int = 0


class BlogPostOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    excerpt: str
    content_md: str
    category: str
    tags: List[str]
    reading_time_min: int
    is_published: bool
    published_at: datetime


class BlogPostCreate(BaseModel):
    slug: str = Field(..., min_length=2, max_length=160, pattern=r"^[a-z0-9-]+$")
    title: str = Field(..., min_length=3, max_length=240)
    excerpt: str = Field(..., min_length=10)
    content_md: str = Field(..., min_length=20)
    category: str = Field(..., min_length=2, max_length=80)
    tags: List[str] = Field(default_factory=list)
    reading_time_min: int = Field(4, ge=1, le=60)
    is_published: bool = True


class ContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    company: str = Field("", max_length=160)
    inquiry_type: str = Field("opportunity", max_length=60)
    message: str = Field(..., min_length=10, max_length=4000)


class ContactOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    company: str
    inquiry_type: str
    message: str
    status: str
    created_at: datetime


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    conversation_id: Optional[str] = Field(None, max_length=64)
    category_filter: Optional[str] = Field(None, max_length=60)


class ChatFeedbackCreate(BaseModel):
    conversation_id: str = Field(..., min_length=1, max_length=64)
    message_id: Optional[int] = None
    rating: int = Field(..., ge=-1, le=1)
    comment: str = Field("", max_length=500)


class RecruiterMatchRequest(BaseModel):
    job_description: str = Field(..., min_length=20, max_length=10000)
    role_title: Optional[str] = Field(None, max_length=160)


class RecruiterMatchResponse(BaseModel):
    role_title: str
    matching_verified_skills: List[str]
    relevant_projects: List[Dict[str, str]]
    relevant_experience: List[Dict[str, str]]
    missing_or_unverified_skills: List[str]
    suggested_interview_topics: List[str]
    candidate_summary: str
    supporting_references: List[Dict[str, str]]
    disclaimer: str


class SemanticSearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500)
    source_type: Optional[str] = Field(None, max_length=60)
    top_k: int = Field(5, ge=1, le=20)


class AdminLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=4, max_length=200)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in_minutes: int


class FeatureFlagOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    key: str
    enabled: bool
    description: str


class FeatureFlagUpdate(BaseModel):
    enabled: bool


class AnalyticsEventCreate(BaseModel):
    event_type: str = Field(..., min_length=1, max_length=80)
    path: str = Field(..., min_length=1, max_length=240)
    referrer: str = Field("", max_length=240)
    metadata_json: Dict[str, Any] = Field(default_factory=dict)


class PaginatedResponse(BaseModel):
    items: List[Any]
    total: int
    page: int
    page_size: int
