"use client";

import { useState } from "react";
import type { Skill } from "@/types/portfolio";

const legends: Record<string, string> = {
  "Frappe Framework": "Frappe", "JWT Authentication": "JWT",
  "Asynchronous Programming": "Async",
  "AI integrations": "AI APIs", "AI chatbots": "Chatbots",
  "Workflow automation": "Workflows",
  "RAG Pipelines": "RAG",
  "n8n Automation": "n8n", "Open-Source & Local AI": "Local AI",
  "MCP (Model Context Protocol)": "MCP", "Prometheus & Grafana": "Monitoring",
  "Locust & Docker": "Load tests",
};

export function SkillKeyboard({skills}: {skills: Skill[]}) {
  const [selected, setSelected] = useState<number>();
  const active = skills.find(skill => skill.id === selected) ?? skills[0];
  if (!active) return null;

  return (
    <div className="key-deck">
      <div className="key-readout" aria-live="polite" aria-atomic="true">
        <div key={active.id}>
          <small>{active.category}</small>
          <h3>{active.name}</h3>
          <p>{active.description}</p>
        </div>
      </div>
      <div className="key-board" role="group" aria-label="Select a skill for details">
        {skills.map((skill, index) => (
          <button type="button" key={skill.id} aria-label={skill.name}
            aria-pressed={active.id === skill.id} onClick={() => setSelected(skill.id)}>
            <span><small>{String(index + 1).padStart(2, "0")}</small>
              {legends[skill.name] ?? skill.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
