"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Gamepad2 } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { HomeClient } from "@/components/sections/HomeClient";
import type { Experience, Profile, Project, Skill } from "@/types/portfolio";
import { WORLD_ZONES, type ZoneId } from "./worldConfig";
import type {
  AutopilotTarget,
  RoverControlsInput,
  WorldTelemetry,
} from "./WorldScene";
import { WorldOptionsProvider } from "./WorldOptions";
import { Windshield } from "./Windshield";
import { MapDrive } from "./MapDrive";
import { useDriving } from "./driving";
import { WorldHUD } from "./WorldHUD";

const WorldScene = dynamic(
  () => import("./WorldScene").then((m) => React.memo(m.WorldScene)),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-slate-950 text-sky-300">
        <div className="text-center font-mono text-sm">
          <div className="mb-2 text-lg font-bold text-white">
            Loading 3D World...
          </div>
          <div>Preparing the roads and sports coupe</div>
        </div>
      </div>
    ),
  },
);

class SceneBoundary extends React.Component<{children:React.ReactNode; recover:()=>void}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(error:Error){console.error("3D scene failed",error);this.props.recover();}
  render(){return this.state.failed?null:this.props.children;}
}

interface PortfolioWorldProps {
  profile: Profile;
  projects: Project[];
  experience: Experience[];
  skills: Skill[];
}

export function PortfolioWorld(props: PortfolioWorldProps) {
  return <WorldOptionsProvider><PortfolioWorldContent {...props}/></WorldOptionsProvider>;
}

function PortfolioWorldContent({
  profile,
  projects,
  experience,
  skills,
}: PortfolioWorldProps) {
  const { theme } = useTheme();
  const [mode, setMode] = useState<"2d" | "3d" | "classic">("3d");
  const [cameraMode, setCameraMode] = useState<"chase" | "top">("chase");
  const [collectedIds, setCollectedIds] = useState<number[]>([]);
  const [openZoneId, setOpenZoneId] = useState<ZoneId | null>(null);
  const [currentStopIndex, setCurrentStopIndex] = useState<number>(0);
  const [isDrivingAuto, setIsDrivingAuto] = useState<boolean>(false);
  const [isAutoTour, setIsAutoTour] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState<WorldTelemetry>({
    x: 0,
    z: 3.5,
    rotation: Math.PI,
    speed: 0,
    activeZone: null,
  });

  const controlsRef = useRef<RoverControlsInput>({
    forward: 0,
    turn: 0,
    boost: false,
  });
  const autopilotTargetRef = useRef<AutopilotTarget | null>(null);

  const handleCollectCore = useCallback((id: number) => {
    setCollectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const goToStop = useCallback((index: number) => {
    const wrapped = (index + WORLD_ZONES.length) % WORLD_ZONES.length;
    const zone = WORLD_ZONES[wrapped];
    setCurrentStopIndex(wrapped);
    setOpenZoneId(null);
    setIsDrivingAuto(true);
    autopilotTargetRef.current = {
      x: zone.position[0],
      z: zone.position[2] + (zone.id === "contact" ? -3.2 : 3.2),
      zoneId: zone.id,
    };
  }, []);

  const handlePrevStop = useCallback(() => {
    setIsAutoTour(false);
    goToStop(currentStopIndex - 1);
  }, [currentStopIndex, goToStop]);

  const handleNextStop = useCallback(() => {
    setIsAutoTour(false);
    goToStop(currentStopIndex + 1);
  }, [currentStopIndex, goToStop]);

  const handleArriveZone = useCallback((zoneId: ZoneId) => {
    setIsDrivingAuto(false);
    setOpenZoneId(zoneId);
    const idx = WORLD_ZONES.findIndex((z) => z.id === zoneId);
    if (idx >= 0) setCurrentStopIndex(idx);
  }, []);

  // Auto-tour advances to the next stop automatically 5s after arriving
  useEffect(() => {
    if (!isAutoTour || isDrivingAuto) return;
    const timer = window.setTimeout(() => {
      goToStop(currentStopIndex + 1);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [isAutoTour, isDrivingAuto, currentStopIndex, goToStop]);

  const [has3D, setHas3D] = useState(false);
  useEffect(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    setHas3D(!!gl);
    if(!gl)setMode("2d");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    if (window.location.hash) setMode("classic");
    function hashChange() {
      if (window.location.hash) setMode("classic");
    }
    window.addEventListener("hashchange", hashChange);
    return () => window.removeEventListener("hashchange", hashChange);
  }, []);
  const manual = () => {
    setIsDrivingAuto(false);
    setIsAutoTour(false);
    setOpenZoneId(null);
  };
  const select = useCallback((id: ZoneId) => {
    setIsAutoTour(false);
    goToStop(WORLD_ZONES.findIndex((zone) => zone.id === id));
  },[goToStop]);
  const { advance, reset } = useDriving({
    controls: controlsRef,
    target: autopilotTargetRef,
    collected: collectedIds,
    collect: handleCollectCore,
    arrive: handleArriveZone,
    inspect: setOpenZoneId,
    telemetry: setTelemetry,
    manual,
    enabled: mode !== "classic",
    is3D:mode==="3d",
  });
  useEffect(() => {
    if (mode === "classic" && window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }, [mode]);

  useEffect(() => {
    const openContact = () => {
      if (mode === "classic") {
        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      const contactIdx = WORLD_ZONES.findIndex((z) => z.id === "contact");
      if (contactIdx >= 0) {
        setIsAutoTour(false);
        goToStop(contactIdx);
        setOpenZoneId("contact");
      }
    };

    if (window.location.hash === "#contact") {
      openContact();
    }
    const onHash = () => {
      if (window.location.hash === "#contact") openContact();
    };
    window.addEventListener("open-contact-zone", openContact);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("open-contact-zone", openContact);
      window.removeEventListener("hashchange", onHash);
    };
  }, [mode, goToStop]);

  const advanceRef=useRef(advance);
  React.useLayoutEffect(()=>{advanceRef.current=advance;});
  const tick=useCallback((dt:number)=>advanceRef.current(dt),[]);
  const ignoreContextLossRef = useRef(false);
  const recover=useCallback(()=>{
    if (ignoreContextLossRef.current) return;
    setMode("2d");
  },[]);

  if (mode === "classic") {
    return (
      <div className="relative">
        <div className="fixed bottom-5 left-5 z-40">
          <button
            type="button"
            onClick={() => {
              ignoreContextLossRef.current = false;
              window.history.replaceState(null, "", window.location.pathname);
              window.scrollTo({ top: 0, behavior: "instant" });
              setMode(has3D ? "3d" : "2d");
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-sky-400/50 bg-slate-950/90 px-4 py-2.5 text-xs font-bold text-sky-200 shadow-xl backdrop-blur-md transition hover:scale-105 hover:bg-sky-500 hover:text-slate-950"
          >
            <Gamepad2 className="h-4 w-4" />
            Drive the map
          </button>
        </div>
        <HomeClient
          profile={profile}
          projects={projects}
          experience={experience}
          skills={skills}
        />
      </div>
    );
  }

  return (
    <section
      aria-label="Interactive driving portfolio"
      className="driving-world relative h-[calc(100dvh-73px)] w-full overflow-hidden bg-slate-950"
    >
      {mode === "2d" ? (
        <MapDrive
          theme={theme}
          advance={tick}
          wide={cameraMode === "top"}
          collected={collectedIds}
          select={select}
        />
      ) : (
        <SceneBoundary recover={recover}>
        <WorldScene
          onContextLost={recover}
          theme={theme}
          advance={tick}
          cameraMode={cameraMode}
          activeZoneId={telemetry.activeZone?.id ?? null}
          collectedIds={collectedIds}
          onOpenZone={select}
        />
        </SceneBoundary>
      )}

      {mode === "3d" && <Windshield/>}
      <WorldHUD
        mode={mode}
        has3D={has3D}
        onSwitchDimension={() => setMode(mode === "2d" ? "3d" : "2d")}
        onReset={() => {
          reset();
          setCurrentStopIndex(0);
        }}
        telemetry={telemetry}
        collectedIds={collectedIds}
        cameraMode={cameraMode}
        currentStopIndex={currentStopIndex}
        isDrivingAuto={isDrivingAuto}
        isAutoTour={isAutoTour}
        onToggleAutoTour={() => {
          setIsAutoTour(!isAutoTour);
          if (!isAutoTour && !isDrivingAuto) goToStop(currentStopIndex + 1);
        }}
        onGoToStop={(idx) => {
          setIsAutoTour(false);
          goToStop(idx);
        }}
        onPrevStop={handlePrevStop}
        onNextStop={handleNextStop}
        onToggleCamera={() =>
          setCameraMode((prev) => (prev === "chase" ? "top" : "chase"))
        }
        onSwitchClassic={() => {
          ignoreContextLossRef.current = true;
          manual();
          autopilotTargetRef.current = null;
          setMode("classic");
        }}
        openZoneId={openZoneId}
        onOpenZone={(id) => setOpenZoneId(id)}
        onCloseZone={() => {
          setIsAutoTour(false);
          setOpenZoneId(null);
        }}
        controlsRef={controlsRef}
        profile={profile}
        projects={projects}
        experience={experience}
        skills={skills}
      />
    </section>
  );
}
