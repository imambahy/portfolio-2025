import type { Ref } from "react";
import type { Project } from "@/data/projects";

type ProjectCardProps = {
  project: Project;
  number: number;
  /** Which side of the map the card docks to on desktop (opposite the landmark). */
  side: "left" | "right";
  headingRef: Ref<HTMLHeadingElement>;
  onClose: () => void;
};

export default function ProjectCard({ project, number, side, headingRef, onClose }: ProjectCardProps) {
  return (
    <div
      id="project-card"
      role="dialog"
      aria-modal="false"
      aria-labelledby="project-card-title"
      className={`project-card project-card--${side}`}
    >
      <button type="button" className="project-card__close" aria-label="Close project summary" onClick={onClose}>
        ×
      </button>
      <p className="project-card__meta">
        {String(number).padStart(2, "0")} · {project.period}
      </p>
      <h3 id="project-card-title" ref={headingRef} tabIndex={-1} className="project-card__title font-display">
        {project.title}
      </h3>
      <p className="project-card__context">
        {project.context} — {project.role}
      </p>
      <p className="project-card__summary">{project.summary}</p>
      <ul className="project-card__stack" aria-label="Tech stack">
        {project.stack.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
      {project.links.length > 0 && (
        <div className="project-card__links">
          {project.links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label} ↗
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
