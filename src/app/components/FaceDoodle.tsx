// Imam's face, drawn in the blue marker from his photo: a thick
// wavy mop falling over the brow, a wide round face, narrow smiling eyes, a broad nose and the smirk.
// Lines carry .ln (drawn in with DrawSVG), the hair .hair (filled in after); the filter makes the
// marker line "boil" like hand-drawn animation.
export default function FaceDoodle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 260 280" role="img" aria-label="A doodle of Imam's face">
      <defs>
        <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence className="boil-noise" type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="1" />
          <feDisplacementMap in="SourceGraphic" scale="2.6" />
        </filter>
      </defs>
      <g filter="url(#boil)">
  <g fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    {/* short neck and the tee's collar */}
    <path className="ln" d="M104 246 C104 256 102 264 98 272 M160 246 C160 256 162 264 166 272"/>
    <path className="ln" d="M64 280 C76 268 92 266 106 268 C118 276 146 276 158 268 C172 266 188 268 200 280"/>
    {/* ears, half under the hair */}
    <path className="ln" d="M44 136 C32 132 28 146 32 160 C35 170 42 174 49 171"/>
    <path className="ln" d="M218 134 C230 130 234 144 230 158 C227 168 220 172 213 169"/>
    {/* a wide round face, full cheeks, a soft broad chin */}
    <path className="ln" d="M46 118 C38 156 46 196 70 222 C92 246 168 248 190 222 C214 196 222 156 214 116"/>
    <path className="ln" d="M104 244 C118 252 144 252 158 244" strokeWidth="3.5" opacity="0.7"/>
    {/* narrow smiling eyes: an upper lid and a short lower line */}
    <path className="ln" d="M76 150 C86 142 102 142 112 149"/>
    <path className="ln" d="M84 154 C92 157 100 157 106 154" strokeWidth="3"/>
    <path className="ln" d="M148 149 C158 142 174 142 184 150"/>
    <path className="ln" d="M154 154 C160 157 168 157 176 154" strokeWidth="3"/>
    {/* a broad nose */}
    <path className="ln" d="M124 156 C122 168 118 176 114 182 C118 190 142 190 146 182 C142 176 138 168 136 156" strokeWidth="4"/>
    <path className="ln" d="M120 184 c3 1 6 1 8 -1 M134 183 c2 2 5 2 8 1" strokeWidth="3"/>
    {/* the smirk: lips pressed together, both corners up, a dimple each side */}
    <path className="ln" d="M90 204 C108 214 150 214 172 200"/>
    <path className="ln" d="M104 212 C118 218 140 218 154 212" strokeWidth="3" opacity="0.7"/>
    <path className="ln" d="M86 199 c-3 4 -3 9 0 12 M176 195 c3 4 3 9 0 12" strokeWidth="3"/>
    {/* puffed cheeks */}
    <path className="ln" d="M62 176 c8 4 18 4 26 0 M172 174 c8 4 18 4 26 0" strokeWidth="3" opacity="0.5"/>
  </g>
  {/* the hair: a thick, wavy mop in clumps, falling unevenly over the brow and the ears */}
  <path className="hair" fill="var(--ink)" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round"
    d="M40 146 C26 128 24 100 34 78 C40 62 50 52 62 46 C66 30 84 20 100 22 C110 12 130 8 146 14
       C160 10 178 16 186 28 C204 30 220 44 224 62 C234 78 236 104 228 124 C226 136 222 146 218 150
       C214 140 210 132 204 128 C204 136 200 142 194 144 C192 134 186 126 178 124 C176 132 170 136 164 134
       C162 124 156 118 148 118 C146 126 140 130 134 128 C132 120 126 114 118 116 C116 124 108 128 102 124
       C100 116 92 112 86 116 C84 124 78 128 70 124 C66 118 60 116 56 120 C52 128 48 138 40 146 Z"/>
  <g fill="none" stroke="var(--background)" strokeWidth="3" strokeLinecap="round" opacity="0.85">
    <path className="ln" d="M58 70 C66 58 78 52 92 50 M104 40 C116 34 132 32 146 36 M160 34 C176 36 192 46 200 60
      M48 104 C54 92 62 86 72 84 M84 86 C96 76 112 74 124 80 M138 76 C152 70 168 74 178 84 M190 82 C200 88 208 100 210 112"/>
  </g>
</g>
    </svg>
  );
}
