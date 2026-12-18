"use client";

import React, { useState } from "react";
import { DrivingSettings } from "./WorldOptions";
import Link from "next/link";
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  ExternalLink,
  Eye,
  Gamepad2,
  HelpCircle,
  LayoutList,
  Mail,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import { buildGmailComposeHref, buildMailtoHref } from "@/lib/api";
import type { Experience, Profile, Project, Skill } from "@/types/portfolio";
import {
  COLLECTIBLE_CORES,
  WORLD_BOUNDS,
  WORLD_ZONES,
  type WorldZone,
  type ZoneId,
} from "./worldConfig";
import type { RoverControlsInput, WorldTelemetry } from "./WorldScene";

interface WorldHUDProps {
  mode: "2d" | "3d";
  has3D: boolean;
  onSwitchDimension: () => void;
  onReset: () => void;
  telemetry: WorldTelemetry;
  collectedIds: number[];
  cameraMode: "chase" | "top";
  currentStopIndex: number;
  isDrivingAuto: boolean;
  isAutoTour: boolean;
  onToggleAutoTour: () => void;
  onGoToStop: (index: number) => void;
  onPrevStop: () => void;
  onNextStop: () => void;
  onToggleCamera: () => void;
  onSwitchClassic: () => void;
  openZoneId: ZoneId | null;
  onOpenZone: (id: ZoneId) => void;
  onCloseZone: () => void;
  controlsRef: React.MutableRefObject<RoverControlsInput>;
  profile: Profile;
  projects: Project[];
  experience: Experience[];
  skills: Skill[];
}

export function WorldHUD({
  mode,
  has3D,
  onSwitchDimension,
  onReset,
  telemetry,
  collectedIds,
  cameraMode,
  currentStopIndex,
  isDrivingAuto,
  isAutoTour,
  onToggleAutoTour,
  onGoToStop,
  onPrevStop,
  onNextStop,
  onToggleCamera,
  onSwitchClassic,
  openZoneId,
  onOpenZone,
  onCloseZone,
  controlsRef,
  profile,
  projects,
  experience,
  skills,
}: WorldHUDProps) {
  const [helpOpen, setHelpOpen] = useState(false);
  const activeZone: WorldZone | null = telemetry.activeZone;
  const speedKmh = Math.round(telemetry.speed * 3.6);

  const setDrive = (patch: Partial<RoverControlsInput>) => {
    Object.assign(controlsRef.current, patch);
  };

  const openZone = WORLD_ZONES.find((z) => z.id === openZoneId) ?? null;

  return (
    <div className="drive-hud pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-3">
        {/* Top Left: Player & Progress */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/75 px-3.5 py-2 text-white shadow-xl backdrop-blur-md">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-bold tracking-wide">
                {profile.name}
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Zap className="h-3 w-3" />
                  {collectedIds.length}/{COLLECTIBLE_CORES.length} Cores
                </span>
                <span>·</span>
                <span>{speedKmh} km/h</span>
              </div>
            </div>
          </div>

          {mode==="3d" && !openZone && <DrivingSettings/>}
          {/* Active Zone Prompt */}
          {activeZone && !openZone && (
            <button
              type="button"
              onClick={() => onOpenZone(activeZone.id)}
              className="flex cursor-pointer items-center gap-2.5 self-start rounded-xl border border-emerald-400/40 bg-slate-950/85 px-3.5 py-2 text-left text-white shadow-lg backdrop-blur-md transition hover:scale-[1.02] hover:border-emerald-300"
            >
              <MapPin className="h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <div className="text-xs font-bold">{activeZone.title}</div>
                <div className="font-mono text-[10px] text-emerald-300">
                  E · View details
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Top Right: Actions + Minimap */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="drive-actions flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              disabled={!has3D}
              onClick={onSwitchDimension}
              title={has3D ? "Switch driving view" : "3D requires WebGL 2"}
              className="rounded-xl bg-orange-400 px-3 py-2 text-xs text-slate-950 font-bold cursor-pointer disabled:hidden"
            >
              {mode === "2d" ? "Drive 3D" : "Drive 2D"}
            </button>
            <button
              type="button"
              onClick={onToggleCamera}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:border-sky-400"
            >
              <Eye className="h-3.5 w-3.5 text-sky-400" />
              {cameraMode === "chase" ? "Overview" : "Follow"}
            </button>
            <button
              type="button"
              onClick={onReset}
              title="Reset to Spawn Plaza (R)"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/75 px-3 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:border-sky-400"
            >
              <RotateCcw className="h-3.5 w-3.5 text-sky-400" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-100 backdrop-blur-md transition hover:bg-amber-500/35"
            >
              <HelpCircle className="h-3.5 w-3.5 text-amber-300" />
              Help
            </button>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("open-ai-chatbot"))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-pink-400/40 bg-pink-500/20 px-3 py-2 text-xs font-semibold text-pink-100 backdrop-blur-md transition hover:bg-pink-500/35"
            >
              <Sparkles className="h-3.5 w-3.5 text-pink-300" />
              Ask AI
            </button>
            <button
              type="button"
              onClick={onSwitchClassic}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-400/40 bg-slate-950/85 px-3 py-2 text-xs font-semibold text-sky-100 backdrop-blur-md transition hover:bg-sky-500/35"
            >
              <LayoutList className="h-3.5 w-3.5" />
              Classic View
            </button>
          </div>

          {/* Interactive Minimap */}
          <div className="hidden rounded-2xl border border-white/15 bg-slate-950/80 p-2 backdrop-blur-md sm:block">
            <div className="mb-1 flex items-center justify-between px-1 font-mono text-[10px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Compass className="h-3 w-3 text-sky-400" />
                DRIVE TO
              </span>
            </div>
            <div className="relative h-32 w-32 overflow-hidden rounded-xl border border-white/10 bg-slate-900/90">
              {WORLD_ZONES.map((z, idx) => {
                const left =
                  ((z.position[0] + WORLD_BOUNDS) / (WORLD_BOUNDS * 2)) * 100;
                const top =
                  ((z.position[2] + WORLD_BOUNDS) / (WORLD_BOUNDS * 2)) * 100;
                return (
                  <button
                    key={z.id}
                    type="button"
                    title={`Drive to ${z.title}`}
                    onClick={() => onGoToStop(idx)}
                    style={{
                      left: `${left}%`,
                      top: `${top}%`,
                      backgroundColor: z.color,
                    }}
                    className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full ring-2 ring-white/30 transition hover:scale-150"
                  />
                );
              })}

              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="-38 -38 76 76"
                aria-hidden="true"
                style={{ pointerEvents: "none" }}
              >
                <path
                  d="M-32 0H32 M0 -32V32 M-19 -16L19 16 M19 -16L-19 16"
                  stroke="#94a3b8"
                  strokeWidth=".6"
                  fill="none"
                />
                {COLLECTIBLE_CORES.filter(
                  (c) => !collectedIds.includes(c.id),
                ).map((c) => (
                  <circle
                    key={c.id}
                    cx={c.position[0]}
                    cy={c.position[2]}
                    r="1.2"
                    fill="#fbbf24"
                  />
                ))}
              </svg>
              <div
                style={{
                  left: `${((telemetry.x + WORLD_BOUNDS) / (WORLD_BOUNDS * 2)) * 100}%`,
                  top: `${((telemetry.z + WORLD_BOUNDS) / (WORLD_BOUNDS * 2)) * 100}%`,
                }}
                className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-orange-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Guided Tour + Controls Bar */}
      <div className="drive-bottom flex flex-wrap items-end justify-between gap-3">
        {/* Guided Point-by-Point Tour Bar */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/85 p-2 text-white shadow-2xl backdrop-blur-md">
            <button
              type="button"
              onClick={onPrevStop}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold transition hover:border-sky-400 hover:bg-sky-500/20"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>

            <div className="flex flex-col items-center px-2 text-center">
              <div className="font-mono text-[10px] tracking-wider text-sky-400">
                {isDrivingAuto
                  ? "AUTOPILOT DRIVING..."
                  : `STOP ${currentStopIndex + 1} / ${WORLD_ZONES.length}`}
              </div>
              <div className="text-xs font-bold">
                {WORLD_ZONES[currentStopIndex]?.title}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                {WORLD_ZONES.map((z, idx) => (
                  <button
                    key={z.id}
                    type="button"
                    title={z.title}
                    onClick={() => onGoToStop(idx)}
                    className={`h-2 cursor-pointer rounded-full transition-all ${
                      idx === currentStopIndex
                        ? "w-5 bg-sky-400"
                        : "w-2 bg-white/25 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onNextStop}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onToggleAutoTour}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                isAutoTour
                  ? "border-emerald-400/50 bg-emerald-500/25 text-emerald-200"
                  : "border-white/15 bg-white/5 text-slate-200 hover:border-sky-400"
              }`}
            >
              {isAutoTour ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause Tour
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Auto Tour
                </>
              )}
            </button>
          </div>

          <div className="hidden rounded-xl border border-white/15 bg-slate-950/75 px-3 py-1.5 font-mono text-[11px] text-slate-300 backdrop-blur-md sm:block">
            Click <span className="text-sky-400">Next / Prev</span> or any dot
            to auto-drive · <span className="text-sky-400">WASD</span> Manual
            Override
          </div>
        </div>

        {/* Touch / Mouse D-Pad */}
        <div
          onPointerCancel={() =>
            setDrive({ turn: 0, forward: 0, boost: false })
          }
          className="drive-pad touch-none select-none pointer-events-auto flex items-center gap-2"
        >
          <div className="grid grid-cols-3 gap-1 rounded-2xl border border-white/15 bg-slate-950/75 p-1.5 backdrop-blur-md">
            <div />
            <button
              type="button"
              aria-label="Drive forward"
              onPointerDown={() => setDrive({ forward: 1 })}
              onPointerUp={() => setDrive({ forward: 0 })}
              onPointerLeave={() => setDrive({ forward: 0 })}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white active:bg-sky-500"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Turn left"
              onPointerDown={() => setDrive({ turn: 1 })}
              onPointerUp={() => setDrive({ turn: 0 })}
              onPointerLeave={() => setDrive({ turn: 0 })}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white active:bg-sky-500"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Drive backward"
              onPointerDown={() => setDrive({ forward: -1 })}
              onPointerUp={() => setDrive({ forward: 0 })}
              onPointerLeave={() => setDrive({ forward: 0 })}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white active:bg-sky-500"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Turn right"
              onPointerDown={() => setDrive({ turn: -1 })}
              onPointerUp={() => setDrive({ turn: 0 })}
              onPointerLeave={() => setDrive({ turn: 0 })}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white active:bg-sky-500"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onPointerCancel={() => setDrive({boost:false,forward:0})} onPointerDown={() => setDrive({ boost: true, forward: 1 })}
            onPointerUp={() => setDrive({ boost: false, forward: 0 })}
            onPointerLeave={() => setDrive({ boost: false, forward: 0 })}
            className="flex h-14 w-14 cursor-pointer flex-col items-center justify-center rounded-2xl border border-pink-400/40 bg-slate-950/90 text-[10px] font-bold text-pink-200 backdrop-blur-md active:bg-pink-500"
          >
            <Zap className="h-4 w-4" />
            BOOST
          </button>
        </div>
      </div>

      {/* Zone Inspector Side Panel (non-blocking so 3D world stays visible) */}
      {openZone && (
        <div className="zone-inspector pointer-events-auto absolute bottom-24 left-4 top-4 z-40 flex w-[calc(100%-2rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-900/90 text-white shadow-2xl backdrop-blur-xl sm:left-6">
          <div className="flex items-start justify-between border-b border-white/10 p-5 pb-4">
            <div>
              <div className="font-mono text-xs tracking-widest text-sky-400">
                {openZone.badge}
              </div>
              <h2 className="mt-1 text-xl font-bold">{openZone.title}</h2>
              <p className="mt-0.5 text-xs text-slate-300">
                {openZone.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseZone}
              aria-label="Close panel"
              className="cursor-pointer rounded-full border border-white/15 p-1.5 text-slate-300 hover:border-white hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div data-lenis-prevent className="flex-1 overflow-y-auto p-5">
            <div className="space-y-4">
              {openZone.id === "plaza" && (
                <>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {profile.bio}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <div className="text-xs text-slate-400">Location</div>
                      <div className="mt-0.5 text-sm font-semibold">
                        {profile.location}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <div className="text-xs text-slate-400">Status</div>
                      <div className="mt-0.5 text-sm font-semibold text-emerald-300">
                        {profile.availability_status}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {openZone.id === "projects" && (
                <div className="space-y-3">
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-[11px] text-indigo-300">
                            {p.domain_label}
                          </div>
                          <h3 className="text-base font-bold">{p.title}</h3>
                        </div>
                        <Link
                          href={`/projects/${p.slug}`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-500/20 px-2.5 py-1 text-xs font-medium text-indigo-200 hover:bg-indigo-500/35"
                        >
                          Details <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-300">
                        {p.summary}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {p.tech_stack.slice(0, 5).map((t) => (
                          <span
                            key={t}
                            className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-200"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:underline"
                  >
                    Open full Projects page{" "}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              {openZone.id === "skills" && (
                <div className="space-y-3">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {skills.map((s) => (
                      <div
                        key={s.id}
                        className="rounded-xl border border-white/10 bg-white/5 p-3"
                      >
                        <div className="font-mono text-[10px] text-emerald-300">
                          {s.category}
                        </div>
                        <div className="text-sm font-bold">{s.name}</div>
                        <p className="mt-1 text-xs text-slate-300">
                          {s.description}
                        </p>
                      </div>
                    ))}
                  </div>
                  <Link
                    href="/skills"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:underline"
                  >
                    Open 3D Skills Universe{" "}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              {openZone.id === "experience" && (
                <div className="space-y-3">
                  {experience.map((exp) => (
                    <div
                      key={exp.id}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4"
                    >
                      <div className="font-mono text-[11px] text-amber-300">
                        {exp.period}
                      </div>
                      <h3 className="text-base font-bold">
                        {exp.role} · {exp.organization}
                      </h3>
                      <p className="mt-1 text-xs text-slate-300">
                        {exp.summary}
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                        {exp.highlights.slice(0, 3).map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {openZone.id === "ailab" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Link
                    href="/ai"
                    className="rounded-2xl border border-pink-400/30 bg-pink-500/15 p-4 transition hover:bg-pink-500/25"
                  >
                    <Sparkles className="h-5 w-5 text-pink-300" />
                    <div className="mt-2 font-bold">Ask AI Assistant</div>
                    <p className="mt-1 text-xs text-slate-300">
                      Chat with an AI trained on Pranjal’s projects and
                      experience.
                    </p>
                  </Link>
                  <Link
                    href="/terminal"
                    className="rounded-2xl border border-sky-400/30 bg-sky-500/15 p-4 transition hover:bg-sky-500/25"
                  >
                    <Terminal className="h-5 w-5 text-sky-300" />
                    <div className="mt-2 font-bold">Interactive Terminal</div>
                    <p className="mt-1 text-xs text-slate-300">
                      Explore portfolio commands in a retro developer shell.
                    </p>
                  </Link>
                  <Link
                    href="/labs"
                    className="rounded-2xl border border-indigo-400/30 bg-indigo-500/15 p-4 transition hover:bg-indigo-500/25"
                  >
                    <div className="font-bold">AI & WebGL Labs</div>
                    <p className="mt-1 text-xs text-slate-300">
                      Experimental demos and interactive prototypes.
                    </p>
                  </Link>
                  <Link
                    href="/blog"
                    className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-4 transition hover:bg-emerald-500/25"
                  >
                    <div className="font-bold">Engineering Blog</div>
                    <p className="mt-1 text-xs text-slate-300">
                      Notes on ERP systems, FastAPI, and applied AI.
                    </p>
                  </Link>
                </div>
              )}

              {openZone.id === "contact" && (
                <div className="space-y-3">
                  <p className="text-sm text-slate-200">
                    {profile.availability_note}
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={buildGmailComposeHref(profile.email)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                    >
                      <Mail className="h-4 w-4" />
                      Compose in Gmail ({profile.email})
                    </a>
                    <a
                      href={buildMailtoHref(profile.email)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold hover:bg-white/20"
                    >
                      <Mail className="h-4 w-4" />
                      Default Mail App
                    </a>
                    {profile.linkedin_url && (
                      <a
                        href={profile.linkedin_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-blue-400/35 bg-blue-500/15 px-4 py-2.5 text-xs font-semibold text-blue-200 hover:bg-blue-500/25"
                      >
                        LinkedIn <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <a
                      href="/Pranjal-Shrivastava-Final.pdf"
                      download="Pranjal-Shrivastava-Final.pdf"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold hover:bg-white/20"
                    >
                      <Download className="h-4 w-4" />
                      Download Resume
                    </a>
                    <Link
                      href="/recruiter"
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      Recruiter Role Match{" "}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 bg-slate-950/60 px-5 py-3">
            <button
              type="button"
              onClick={onPrevStop}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold hover:border-sky-400"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev Point
            </button>
            <button
              type="button"
              onClick={onNextStop}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
            >
              Next Point
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
      {/* Navigation & Controls Help Modal */}
      {helpOpen && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl border border-white/15 bg-slate-900/95 p-6 text-white shadow-2xl">
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              aria-label="Close help"
              className="absolute right-4 top-4 cursor-pointer rounded-full border border-white/15 p-1.5 text-slate-300 hover:border-white hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="font-mono text-xs tracking-widest text-amber-300">
              HOW TO NAVIGATE
            </div>
            <h2 className="mt-1 text-xl font-bold">3D Portfolio Controls</h2>

            <ul className="mt-4 space-y-2.5 text-xs text-slate-200">
              <li className="rounded-xl border border-white/10 bg-white/5 p-3">
                <strong className="text-sky-300">1. Guided Point-by-Point Tour:</strong>{" "}
                Click <strong>Next</strong>, <strong>Prev</strong>, any stop dot, or{" "}
                <strong>Auto Tour</strong> at the bottom to auto-drive between sections.
              </li>
              <li className="rounded-xl border border-white/10 bg-white/5 p-3">
                <strong className="text-sky-300">2. 2D Drive &amp; Keyboard:</strong>{" "}
                Use <strong>WASD / Arrow keys</strong> + <strong>Space or Shift (Boost), F (Drift)</strong>, or the
                on-screen <strong>2D D-Pad</strong> in the bottom-right.
              </li>
              <li className="rounded-xl border border-white/10 bg-white/5 p-3">
                <strong className="text-sky-300">3. Radar Minimap &amp; Camera:</strong>{" "}
                Click any colored dot on the top-right radar to drive straight there, or toggle{" "}
                <strong>Chase Cam / Top-Down</strong>.
              </li>
              <li className="rounded-xl border border-white/10 bg-white/5 p-3">
                <strong className="text-sky-300">4. Ask AI &amp; Classic View:</strong>{" "}
                Click <strong>Ask AI</strong> to chat with Pranjal&apos;s AI assistant, or{" "}
                <strong>Classic View</strong> for the standard scrollable page.
              </li>
            </ul>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setHelpOpen(false);
                  window.dispatchEvent(new Event("open-ai-chatbot"));
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-pink-400/40 bg-pink-500/20 px-3.5 py-2 text-xs font-semibold text-pink-100 hover:bg-pink-500/35"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Open Ask AI
              </button>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="cursor-pointer rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
