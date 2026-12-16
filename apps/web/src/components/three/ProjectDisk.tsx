import type { CSSProperties } from "react";
import { Bot, Boxes, Braces, Cable, Database, Film, Gauge, Network, PanelTop, Server, Terminal, Workflow } from "lucide-react";

const marks = [Database, PanelTop, Server, Gauge, Film, Boxes, Network, Workflow, Bot, Terminal, Cable, Braces];
const colors = ["#5266ef", "#fc804b", "#70cba4", "#efb44d", "#b29afa", "#ee829c"];

export function ProjectDisk({number}: {number: number}) {
  const Mark = marks[(number - 1) % marks.length];
  const style = { "--plastic": colors[(number - 1) % colors.length] } as CSSProperties;
  return (
    <div className="disk-stage" style={style} aria-hidden="true">
      <div className="disk-turn">
        <div className="disk">
          <div className="disk-cover">
            <i className="shutter" />
            <div className="disk-label"><Mark/><b>PS–{String(number).padStart(2,"0")}</b></div>
          </div>
          <i className="disk-edge" />
          <i className="disk-base" />
        </div>
      </div>
    </div>
  );
}
