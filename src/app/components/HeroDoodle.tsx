"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

// Imam as a naive marker doodle (see DoodleDefs and .claude/skills/doodle-design): a wide round face,
// wavy black hair with a fringe, happy squinting eyes and a crooked smile, in a black tee.
// Solid ink areas use the scratchy marker fill; the whole drawing gets the hand-drawn wobble.
const SKIN = "var(--background)";
const INK = "var(--scratch)";
const CHEEK = "var(--tint-2)";

const FACE = { x: 150, y: 112 }; // where the face "looks from"
const NECK = { x: 150, y: 168 };
/** y of the seat (the top of the bench he sits on), in viewBox units. */
const DOODLE_SEAT_Y = 250;
const DOODLE_VIEWBOX = { w: 300, h: 360 };

// Sitting with legs dangling, the face turning toward the pointer, a wave hello on load.
export default function HeroDoodle({ className }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const faceRef = useRef<SVGGElement>(null);
  const armRef = useRef<SVGGElement>(null);
  const legsRef = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const svg = svgRef.current;
    const head = headRef.current;
    const face = faceRef.current;
    const arm = armRef.current;
    const legs = legsRef.current.filter((el): el is SVGGElement => !!el);
    if (!svg || !head || !face || !arm) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = { duration: reduce ? 0 : 0.3, ease: "power3.out" };
    const faceX = gsap.quickTo(face, "x", ease);
    const faceY = gsap.quickTo(face, "y", ease);
    const tilt = gsap.quickTo(head, "rotation", { duration: reduce ? 0 : 0.6, ease: "power3.out" });
    gsap.set(head, { svgOrigin: `${NECK.x} ${NECK.y}` });
    gsap.set(arm, { svgOrigin: "198 196" });

    const anims: (gsap.core.Animation | undefined)[] = [];
    if (!reduce) {
      // wave hello, then the occasional wave
      const wave = () => {
        gsap.to(arm, { rotation: -16, duration: 0.18, yoyo: true, repeat: 5, ease: "sine.inOut" });
      };
      anims.push(gsap.delayedCall(1.4, wave));
      anims.push(gsap.to({}, { duration: 7, repeat: -1, onRepeat: wave }));
      // legs swing a little, out of phase
      legs.forEach((leg, i) => {
        gsap.set(leg, { svgOrigin: `${i ? 175 : 125} ${DOODLE_SEAT_Y}` });
        anims.push(gsap.to(leg, { rotation: i ? -7 : 7, duration: 1.1 + i * 0.25, yoyo: true, repeat: -1, ease: "sine.inOut" }));
      });
    }

    // The eyes are happy squints, so the whole face (eyes, nose, smile, cheeks) shifts toward the pointer.
    const lookAt = (px: number, py: number) => {
      const box = svg.getBoundingClientRect();
      const unit = box.width / DOODLE_VIEWBOX.w; // px per viewBox unit
      const dx = px - (box.left + FACE.x * unit);
      const dy = py - (box.top + FACE.y * unit);
      const reach = Math.min(Math.hypot(dx, dy) / 260, 1);
      const angle = Math.atan2(dy, dx);
      faceX(Math.cos(angle) * 9 * reach);
      faceY(Math.sin(angle) * 5 * reach);
      tilt(Math.max(-6, Math.min(6, (px - (box.left + NECK.x * unit)) / 120)));
    };
    const onMove = (e: PointerEvent) => lookAt(e.clientX, e.clientY);
    window.addEventListener("pointermove", onMove);

    // Without a mouse, glance around now and then.
    let glance: gsap.core.Tween | undefined;
    if (!window.matchMedia("(pointer: fine)").matches && !reduce) {
      const look = () => {
        const box = svg.getBoundingClientRect();
        lookAt(box.left + gsap.utils.random(-400, 700), box.top + gsap.utils.random(-300, 300));
        glance = gsap.delayedCall(gsap.utils.random(1.6, 3.2), look);
      };
      glance = gsap.delayedCall(1.8, look);
    }

    return () => {
      window.removeEventListener("pointermove", onMove);
      glance?.kill();
      anims.forEach((a) => a?.kill());
      gsap.killTweensOf([head, face, arm, ...legs]);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${DOODLE_VIEWBOX.w} ${DOODLE_VIEWBOX.h}`}
      className={`doodle${className ? ` ${className}` : ""}`}
      aria-hidden="true"
    >
      <g stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        {/* legs dangling over the seat (swing from the seat) */}
        {[
          { d: "M112 244 C110 272 113 300 113 326 L137 327 C138 300 136 272 138 244 Z", shoe: "M104 326 C104 314 124 312 138 318 C146 322 146 338 132 340 L110 340 C102 340 100 332 104 326 Z" },
          { d: "M162 244 C163 272 161 300 163 326 L187 325 C186 300 188 272 187 244 Z", shoe: "M160 320 C170 312 194 312 198 324 C202 334 196 340 186 340 L166 340 C156 340 154 328 160 320 Z" },
        ].map((leg, i) => (
          <g
            key={i}
            ref={(el) => {
              legsRef.current[i] = el;
            }}
          >
            <path fill={SKIN} d={leg.d} />
            <path fill={INK} d={leg.shoe} />
          </g>
        ))}

        {/* black tee */}
        <path fill={INK} d={`M96 ${DOODLE_SEAT_Y + 2} C92 222 97 194 116 182 C132 174 168 173 184 181 C203 193 208 222 204 ${DOODLE_SEAT_Y + 2} Z`} />

        {/* left arm resting on the seat */}
        <path fill="none" strokeWidth={26} d="M110 196 Q90 218 87 244" />
        <path fill="none" stroke={SKIN} strokeWidth={16} d="M110 196 Q90 218 87 244" />
        <path fill={INK} d="M102 188 C112 182 122 186 122 196 C118 208 106 210 98 204 C94 198 96 192 102 188 Z" />
        <path fill={SKIN} d="M76 246 C76 236 96 234 98 246 C99 256 90 262 84 260 C78 258 76 252 76 246 Z" />

        {/* right arm waving */}
        <g ref={armRef}>
          <path fill="none" strokeWidth={26} d="M194 198 Q224 176 234 142" />
          <path fill="none" stroke={SKIN} strokeWidth={16} d="M194 198 Q224 176 234 142" />
          <path fill={INK} d="M182 192 C186 182 200 180 206 188 C210 198 202 208 192 208 C184 206 180 200 182 192 Z" />
          <path fill={SKIN} d="M223 134 C221 114 233 106 241 110 C251 108 257 118 254 132 L250 142 C242 150 230 148 225 141 Z" />
          <path fill="none" strokeWidth={4} d="M233 117 v-9 M241 114 v-10 M249 118 v-8" />
        </g>

        {/* head (tilts toward the pointer) */}
        <g ref={headRef}>
          <path fill={SKIN} d="M90 98 C80 94 76 106 80 116 C84 126 92 126 94 120" />
          <path fill={SKIN} d="M210 98 C220 94 224 106 220 116 C216 126 208 126 206 120" />
          <path fill={SKIN} d="M88 106 C86 68 112 48 150 47 C190 46 215 68 212 106 C214 148 190 173 150 172 C110 173 86 148 88 106 Z" />

          {/* the face shifts toward the pointer */}
          <g ref={faceRef}>
            <ellipse cx={112} cy={136} rx={14} ry={9} fill={CHEEK} stroke="none" />
            <ellipse cx={188} cy={136} rx={14} ry={9} fill={CHEEK} stroke="none" />
            <path fill="none" d="M110 116 Q123 106 136 115" />
            <path fill="none" d="M164 115 Q177 106 190 116" />
            <path fill="none" strokeWidth={4.5} d="M142 128 C140 138 146 142 151 140 C156 142 162 138 159 128" />
            <path fill="none" d="M122 150 Q150 164 180 147" />
            <path fill="none" strokeWidth={4} d="M178 143 Q185 148 181 154" />
          </g>

          {/* wavy black hair with a fringe falling on the forehead */}
          <path
            fill={INK}
            d="M80 100 C68 88 70 66 82 58 C78 42 94 30 108 34 C114 20 134 16 146 24 C156 14 178 16 186 28 C200 24 216 36 214 50 C228 58 230 80 220 90 C224 100 217 106 210 102 C207 90 199 84 190 88 C186 77 176 73 167 80 C160 70 147 70 140 80 C132 72 118 74 114 87 C105 80 94 85 95 98 C91 106 83 108 80 100 Z"
          />
          <path fill="none" stroke="var(--background)" strokeWidth={2.5} opacity={0.5} d="M118 50 q8 -9 15 0 M158 42 q8 -9 15 0 M190 60 q8 -7 13 2 M96 72 q6 -8 13 -2" />
        </g>
      </g>
    </svg>
  );
}

