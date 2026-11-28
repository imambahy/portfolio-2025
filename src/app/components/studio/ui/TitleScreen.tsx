"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

// The game's opening screen, over the living scene: the title and a menu set as signs.
// Up/Down move between the signs, Enter picks one. The words come from the game (`copy`).

export type TitleCopy = {
  kicker: string;
  name: string;
  sub: string;
  lede: string;
  start: string;
  resume: (n: number, total: number) => string;
  list: string;
  keys: (touch: boolean) => [string, string][];
};

type Props = { copy: TitleCopy; metCount: number; total: number; touch: boolean; onStart: () => void; onList: () => void };

export default function TitleScreen({ copy, metCount, total, touch, onStart, onList }: Props) {
  const [showKeys, setShowKeys] = useState(false);
  const startRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => startRef.current?.focus(), []);

  // arrows move between the signs, wrapping round
  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const signs = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>(".city-sign") ?? [])];
    const at = signs.indexOf(document.activeElement as HTMLButtonElement);
    const next = (at + (e.key === "ArrowDown" ? 1 : -1) + signs.length) % signs.length;
    signs[next]?.focus();
  };

  return (
    <div className="city-title" role="dialog" aria-modal="true" aria-labelledby="city-title-name">
      <div className="city-title__card">
        <p className="city-title__kicker">{copy.kicker}</p>
        <h2 id="city-title-name" className="city-title__name">
          {copy.name}
        </h2>
        <p className="city-title__sub">{copy.sub}</p>
        <p className="city-title__lede">{copy.lede}</p>
        <div ref={menuRef} className="city-title__menu" onKeyDown={onMenuKey}>
          <button ref={startRef} type="button" className="city-sign city-sign--go" onClick={onStart}>
            {metCount > 0 ? copy.resume(metCount, total) : copy.start}
          </button>
          <button type="button" className="city-sign" onClick={onList}>
            {copy.list}
          </button>
          <button type="button" className="city-sign city-sign--plain" aria-expanded={showKeys} onClick={() => setShowKeys((v) => !v)}>
            Kontrol
          </button>
        </div>
        {showKeys && (
          <dl className="city-title__keys">
            {copy.keys(touch).map(([dt, dd]) => (
              <div key={dt} className="contents">
                <dt>{dt}</dt>
                <dd>{dd}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
