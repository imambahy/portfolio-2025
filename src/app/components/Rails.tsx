// The two side rails of the dashed frame, each with a line of vertical text.
export default function Rails() {
  return (
    <>
      <div className="rail rail--left" aria-hidden="true">
        <span className="rail__text label">Imam Bahy Putra Susetyo · Fullstack Web Developer</span>
      </div>
      <div className="rail rail--right" aria-hidden="true">
        <span className="rail__text label">Track Record · Portfolio 2026</span>
      </div>
    </>
  );
}
