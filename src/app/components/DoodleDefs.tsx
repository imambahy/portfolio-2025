// Shared paint for every doodle on the page, defined once and referenced by id from any SVG:
// - #doodle-scratch: solid ink with paper-coloured dry-brush scratches (the marker fill for hair,
//   shoes, dark clothes). Its colours follow the mode, so it flips in negative mode. Doodles use it
//   through the --scratch token, so an inverted zone (the footer) can switch to #doodle-scratch-inv.
// - #doodle-rough: a light displacement that wobbles straight vector lines into a marker stroke.
//   Apply it with the .doodle class; keep it off text-heavy UI and photos.
export default function DoodleDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="doodle-scratch" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
          <rect width="26" height="26" fill="var(--ink)" />
          <path
            d="M3 5 h8 M15 10 h7 M6 16 h5 M14 21 h8 M1 24 h3"
            stroke="var(--background)"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.5"
          />
        </pattern>
        <pattern id="doodle-scratch-inv" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
          <rect width="26" height="26" fill="var(--background)" />
          <path
            d="M3 5 h8 M15 10 h7 M6 16 h5 M14 21 h8 M1 24 h3"
            stroke="var(--ink)"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.5"
          />
        </pattern>
        <filter id="doodle-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
