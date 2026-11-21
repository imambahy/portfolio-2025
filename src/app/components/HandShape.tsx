// Doodle pointing hand used by the big map hand, in the naive marker style: soft lumpy fingers.
// Drawn in a 100x100 box pointing up, fingertip at (31, 3), wrist around y = 84.
// Fill comes from the --hand token; strokes are inherited from the parent group.
export const HAND_TIP = { x: 31, y: 3 };

export default function HandShape() {
  return (
    <>
      <path fill="var(--hand)" d="M45 32 C45 27 56 27 57 33 L57 48 C57 52 46 52 45 48 Z" />
      <path fill="var(--hand)" d="M56 34 C56 29 67 29 67 35 L67 50 C66 54 57 54 56 50 Z" />
      <path fill="var(--hand)" d="M66 37 C66 32 76 32 76 38 L76 52 C75 56 67 56 66 52 Z" />
      <path fill="var(--hand)" d="M24 11 C23 5 28 3 31 3 C36 3 39 7 38 12 L39 44 L24 46 Z" />
      <path fill="var(--hand)" d="M22 46 C21 39 27 37 33 38 L68 41 C77 42 80 48 79 56 L78 66 C76 81 65 85 56 84 L44 84 C27 84 21 76 22 64 Z" />
      <path fill="var(--hand)" d="M24 55 C15 52 12 61 16 66 C19 70 27 68 37 66 C43 63 42 57 38 56 C34 55 29 56 24 55 Z" />
      <path fill="none" d="M27 10 C29 7 33 7 35 10 M30 29 q3 2 6 0 M55 46 L55 53 M65 48 L65 55" />
    </>
  );
}
