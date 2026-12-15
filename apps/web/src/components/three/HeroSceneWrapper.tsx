"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "@/components/layout/ThemeProvider";
import { detectWebGL } from "@/lib/utils";

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] w-full items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--fg-muted)] sm:h-[480px]">
      Initialising 3D ERP Engine...
    </div>
  ),
});

export function HeroSceneWrapper() {
  const { reducedMotion } = useTheme();
  const [webglReady, setWebglReady] = useState<boolean | null>(null);

  useEffect(() => {
    setWebglReady(detectWebGL());
  }, []);

  if (webglReady === false || reducedMotion) {
    return (
      <div className="flex h-[420px] w-full flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:h-[480px]">
        <div className="flex items-center justify-between font-mono text-xs text-[var(--fg-muted)]">
          <span>STATIC ARCHITECTURE MODE</span>
          <span className="rounded-full border border-[var(--border)] px-2.5 py-0.5">
            {reducedMotion ? "REDUCED MOTION" : "WEBGL FALLBACK"}
          </span>
        </div>
        <div className="my-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 font-mono text-xs leading-relaxed">
          <p className="text-[var(--fg-muted)]"># developer.py</p>
          <p className="mt-2">
            <span className="text-[var(--accent)]">class</span>{" "}
            <span className="text-[var(--accent-secondary)]">Pranjal</span>(Developer):
          </p>
          <p className="pl-4">stack = [&quot;Python&quot;, &quot;Frappe&quot;, &quot;ERPNext&quot;, &quot;FastAPI&quot;]</p>
          <p className="pl-4 mt-1">
            <span className="text-[var(--accent)]">def</span> build(self, process):
          </p>
          <p className="pl-8">model = self.understand(process)</p>
          <p className="pl-8">return self.ship(model)</p>
        </div>
        <p className="font-mono text-[11px] text-[var(--fg-muted)]">
          All interactive features, AI assistant, and case studies remain fully functional.
        </p>
      </div>
    );
  }

  return <HeroCanvas />;
}
