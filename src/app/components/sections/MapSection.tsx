"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { projects } from "@/data/projects";
import BekasiMap, { cardSide } from "../map/BekasiMap";
import ProjectCard from "../map/ProjectCard";
import MapHand from "../map/MapHand";

export default function MapSection() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectionTick, setSelectionTick] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const landmarkRefs = useRef(new Map<string, SVGGElement>());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastOpenedRef = useRef<string | null>(null);

  const selectedIndex = projects.findIndex((p) => p.id === selectedId);
  const selected = selectedIndex >= 0 ? projects[selectedIndex] : null;

  const registerLandmark = (id: string, el: SVGGElement | null) => {
    if (el) landmarkRefs.current.set(id, el);
    else landmarkRefs.current.delete(id);
  };

  const close = () => {
    const id = lastOpenedRef.current;
    setSelectedId(null);
    setSelectionTick((t) => t + 1);
    if (id) landmarkRefs.current.get(id)?.focus();
  };

  const toggle = (id: string) => {
    if (id === selectedId) return close();
    lastOpenedRef.current = id;
    setSelectedId(id);
    setSelectionTick((t) => t + 1);
  };

  // Move focus into the card whenever a project opens.
  useEffect(() => {
    if (selectedId) headingRef.current?.focus();
  }, [selectedId]);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Clicking empty map space closes the card.
  const handleBackgroundClick = (e: MouseEvent) => {
    if (selectedId && !(e.target as Element).closest(".landmark, .project-card")) close();
  };

  return (
    <div ref={sectionRef} className="map-section relative h-full" onClick={handleBackgroundClick}>
      {/* Full-bleed map; on portrait/narrow screens it keeps full height and pans sideways. */}
      <div className="map-viewport">
        <div className="map-canvas">
          <BekasiMap selectedId={selectedId} onSelect={toggle} registerLandmark={registerLandmark} />
        </div>
      </div>
      <div className="map-label">
        <p className="map-label__title font-display">Project map</p>
        <p className="map-label__hint">
          Pick a landmark<span className="map-label__swipe"> · swipe to explore →</span>
        </p>
      </div>
      <MapHand
        sectionRef={sectionRef}
        selectedEl={selectedId ? (landmarkRefs.current.get(selectedId) ?? null) : null}
        selectionTick={selectionTick}
      />
      {selected && (
        <ProjectCard
          key={selected.id}
          project={selected}
          number={selectedIndex + 1}
          side={cardSide(selected.landmark)}
          headingRef={headingRef}
          onClose={close}
        />
      )}
    </div>
  );
}
