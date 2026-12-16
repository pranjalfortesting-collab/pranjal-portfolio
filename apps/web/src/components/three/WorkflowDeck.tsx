"use client";

import { useEffect, useState } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";

const SDLC_STEPS = [
  { code: "01", title: "Discovery", desc: "Understanding client requirements, business problems, and objectives." },
  { code: "02", title: "Analysis", desc: "Analyzing requirements and defining technical solutions." },
  { code: "03", title: "Architecture", desc: "Planning application structure, database models, and technical components." },
  { code: "04", title: "Development", desc: "Building frontend interfaces, backend functionality, APIs, and database operations." },
  { code: "05", title: "Testing", desc: "Debugging, validating features, and improving application reliability." },
  { code: "06", title: "Implementation", desc: "Preparing the application for real-world usage." },
  { code: "07", title: "Deployment", desc: "Deploying and delivering software solutions." },
  { code: "08", title: "Maintenance", desc: "Handling feedback, improvements, and ongoing technical support." },
];

/*
 * Playback storyboard
 *    0 ms   Reels engage and the current track lights up.
 *  220 ms   The track description settles.
 * 4500 ms   Advance one track. Stop at the end of side A.
 * A manual selection interrupts playback immediately.
 */
const TRACK_MS = 4500;
const LAST = SDLC_STEPS.length - 1;

export function WorkflowDeck() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = SDLC_STEPS[index];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index === LAST) setPlaying(false);
      else setIndex(index + 1);
    }, TRACK_MS);
    return () => window.clearTimeout(timer);
  }, [playing, index]);

  function select(next: number) {
    setPlaying(false);
    setIndex(next);
  }

  return (
    <div className="workflow-deck" data-playing={playing}>
      <div className="player">
        <div className="tape-slot" aria-hidden="true">
          <div className="tape-shell">
            <div className="tape-paper">
              <div className="tape-name"><b>A</b> Engineering notes <strong>PS–08</strong></div>
              <div className="tape-window">
                <i/><span style={{"--fill": (index + 1) * 12.5 + "%"} as React.CSSProperties}/><i/>
              </div>
            </div>
            <div className="tape-bottom"><i/><i/><i/><i/></div>
          </div>
        </div>
        <div className="transport">
          <button aria-label="Previous stage" disabled={!index} onClick={() => select(index - 1)}><SkipBack size={18}/></button>
          <button onClick={() => {
            if (!playing && index === LAST) setIndex(0);
            setPlaying(!playing);
          }}>
            {playing ? <Pause size={18}/> : <Play size={18}/>}
            {playing ? "Pause" : index === LAST ? "Replay" : "Play"}
          </button>
          <button aria-label="Next stage" disabled={index === LAST} onClick={() => select(index + 1)}><SkipForward size={18}/></button>
          <output aria-label="Stage number">{step.code} / 08</output>
        </div>
      </div>
      <div className="tracks">
        <div className="track-readout" aria-live="polite" aria-atomic="true">
          <h3>{step.title}</h3>
          <p key={index}>{step.desc}</p>
        </div>
        <div className="track-list">
          {SDLC_STEPS.map((track, n) => (
            <button key={track.code} aria-pressed={index === n} onClick={() => select(n)}>
              <small>{track.code}</small>{track.title}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
