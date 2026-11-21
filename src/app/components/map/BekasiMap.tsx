import type { ComponentType, KeyboardEvent } from "react";
import { projects, type Landmark } from "@/data/projects";
import { GrassTicks, Housing, Office, Park, Shophouse, Stadium, Station, Train, Tree } from "./MapDoodles";

type Point = [number, number];

// Map geometry shared with the home stage, which lines its own rail and travelling train up with these.
export const MAP_SIZE = { w: 1600, h: 1000 };
export const MAP_RAIL = { top: 228, bottom: 244, tieGap: 24 };
export const MAP_TRAIN = { x: 930, y: 242 };

type LandmarkSpot = {
  x: number;
  y: number;
  trail: Point;
  /** Clickable area around the doodle, relative to (x, y): [left, top, width, height]. */
  hit: [number, number, number, number];
  Doodle: ComponentType<{ x: number; y: number }>;
};

// Where each landmark sits on the 1600x1000 map, and where the project trail passes it.
const LANDMARKS: Record<Landmark, LandmarkSpot> = {
  park: { x: 270, y: 800, trail: [330, 868], hit: [-170, -145, 340, 200], Doodle: Park },
  shophouse: { x: 330, y: 470, trail: [470, 494], hit: [-145, -205, 290, 220], Doodle: Shophouse },
  office: { x: 650, y: 470, trail: [700, 500], hit: [-205, -315, 320, 350], Doodle: Office },
  stadium: { x: 640, y: 805, trail: [640, 878], hit: [-185, -150, 380, 220], Doodle: Stadium },
  housing: { x: 1180, y: 800, trail: [1180, 866], hit: [-135, -160, 320, 195], Doodle: Housing },
  station: { x: 1250, y: 372, trail: [1250, 400], hit: [-170, -130, 340, 150], Doodle: Station },
};

const CENTER: Point = [800, 500];

/** Desktop side for a landmark's summary card: away from the landmark so it stays visible. */
export const cardSide = (landmark: Landmark) => (LANDMARKS[landmark].x < CENTER[0] ? "right" : "left");

// Hand-drawn-looking trail: each leg is a gentle arc that bows toward the map centre,
// so it never swings past the paper edge.
function trailPath(points: Point[]) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
    let [nx, ny] = [-(by - ay) * 0.15, (bx - ax) * 0.15];
    if (nx * (CENTER[0] - mx) + ny * (CENTER[1] - my) < 0) [nx, ny] = [-nx, -ny];
    d += ` Q${mx + nx} ${my + ny} ${bx} ${by}`;
  }
  return d;
}

const railTies = Array.from({ length: 68 }, (_, i) => `M${i * MAP_RAIL.tieGap} ${MAP_RAIL.top - 6} v28`).join(" ");
const trailPoints = projects.map((p) => LANDMARKS[p.landmark].trail);
// Chronological, so keyboard focus follows the trail (landmark doodles don't overlap).
const landmarks = projects.map((project, i) => ({ project, number: i + 1, ...LANDMARKS[project.landmark] }));

function Car({ x, y, fill, truck = false }: { x: number; y: number; fill: string; truck?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill={fill} d={truck ? "M0 0 V-26 H52 V0 Z M52 0 V-18 L70 -18 L74 0 Z" : "M0 0 Q0 -12 10 -14 L18 -24 H40 L50 -14 Q58 -12 58 0 Z"} />
      <circle cx={14} cy={2} r={7} fill="var(--scratch)" strokeWidth={3} />
      <circle cx={truck ? 60 : 44} cy={2} r={7} fill="var(--scratch)" strokeWidth={3} />
    </g>
  );
}

type BekasiMapProps = {
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Lets the parent return focus to a landmark when its card closes. */
  registerLandmark: (id: string, el: SVGGElement | null) => void;
};

export default function BekasiMap({ selectedId, onSelect, registerLandmark }: BekasiMapProps) {
  const handleKey = (id: string) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(id);
    }
  };

  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full"
      role="group"
      aria-label="Illustrated map with a landmark for each project"
    >
      <g stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        {/* full-bleed ground: the map covers the whole section */}
        <rect width={1600} height={1000} fill="var(--land)" stroke="none" />

        {/* everything but the train gets the marker wobble (the train must match the stage's
            travelling copy exactly when they hand over, so it stays unfiltered) */}
        <g filter="url(#doodle-rough)">
          {/* Tol Jakarta–Cikampek */}
          <path fill="var(--road)" d="M0 100 H1600 V166 H0 Z" />
          <path fill="none" stroke="var(--road-line)" strokeDasharray="22 18" d="M0 133 H1600" />
          <Car x={240} y={126} fill="var(--mustard)" />
          <Car x={620} y={160} fill="var(--mauve)" truck />
          <Car x={1120} y={126} fill="var(--roof)" />
          <Car x={1400} y={160} fill="var(--water)" />

          {/* KRL rail */}
          <path fill="none" strokeWidth={3} d={railTies} />
          <path fill="none" d={`M0 ${MAP_RAIL.top} H1600 M0 ${MAP_RAIL.bottom} H1600`} />

          {/* Jl. Kalimalang + Kalimalang canal */}
          <path fill="var(--road)" d="M0 530 H1600 V562 H0 Z" />
          <path
            fill="var(--water)"
            d="M0 596 Q200 576 400 596 T800 596 T1200 596 T1600 596 V650 Q1400 670 1200 650 T800 650 T400 650 T0 650 Z"
          />
          <path fill="none" strokeWidth={3} d="M140 622 q10 -6 20 0 M520 628 q10 -6 20 0 M1060 620 q10 -6 20 0 M1450 626 q10 -6 20 0" />

          {/* main avenue + bridge over the canal */}
          <path fill="var(--road)" d="M826 166 H886 V1000 H826 Z" />
          <path fill="none" stroke="var(--road-line)" strokeDasharray="18 16" d="M856 270 V520 M856 680 V1000" />
          <path fill="var(--wall)" d="M812 576 H900 V670 H812 Z" />
          <path fill="none" d="M822 584 V662 M890 584 V662" />

          {/* scenery */}
          {(
            [
              [130, 400, 1],
              [190, 360, 0.8],
              [500, 340, 0.9],
              [990, 470, 1],
              [1060, 500, 0.8],
              [1470, 470, 1],
              [1500, 520, 0.8],
              [130, 720, 0.9],
              [960, 740, 0.9],
              [1440, 760, 1],
              [1490, 880, 0.8],
              [1400, 890, 0.7],
            ] as const
          ).map(([x, y, s]) => (
            <Tree key={`${x},${y}`} x={x} y={y} s={s} />
          ))}
          <GrassTicks
            points={[
              [260, 330],
              [420, 300],
              [960, 330],
              [1100, 300],
              [1430, 300],
              [520, 510],
              [1200, 500],
              [470, 880],
              [920, 820],
              [1300, 690],
              [1520, 690],
              [100, 860],
            ]}
          />

          {/* project trail, in chronological order */}
          <path fill="none" strokeWidth={5} strokeDasharray="14 16" d={trailPath(trailPoints)} />

          {/* landmarks: one button per project, numbered along the trail */}
          {landmarks.map(({ project, number, x, y, trail, hit, Doodle }) => (
            <g
              key={project.id}
              ref={(el) => registerLandmark(project.id, el)}
              className="landmark"
              data-selected={selectedId === project.id}
              role="button"
              tabIndex={0}
              aria-label={`${number}. ${project.title}, ${project.period}`}
              aria-expanded={selectedId === project.id}
              aria-controls="project-card"
              onClick={() => onSelect(project.id)}
              onKeyDown={handleKey(project.id)}
            >
              <rect
                className="landmark__hit"
                x={x + hit[0]}
                y={y + hit[1]}
                width={hit[2]}
                height={hit[3]}
                rx={28}
              />
              <g className="landmark__lift">
                <Doodle x={x} y={y} />
                <g transform={`translate(${trail[0]} ${trail[1]})`}>
                  <circle r={17} fill="var(--wall)" />
                  <text
                    y={8}
                    textAnchor="middle"
                    fontSize={24}
                    fill="var(--ink)"
                    stroke="none"
                    style={{ fontFamily: "var(--font-shantell)", fontWeight: 700 }}
                  >
                    {number}
                  </text>
                </g>
              </g>
            </g>
          ))}
        </g>

        {/* on scroll this train hands over to the stage's travelling train (IntroMapFlip) */}
        <g className="map-train">
          <Train x={MAP_TRAIN.x} y={MAP_TRAIN.y} />
        </g>
      </g>
    </svg>
  );
}
