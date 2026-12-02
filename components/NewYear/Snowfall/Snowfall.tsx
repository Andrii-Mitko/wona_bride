import type { CSSProperties } from "react";
import css from "./Snowfall.module.css";

// Значення детерміновані, щоб не було розбіжностей при гідратації
const FLAKES = Array.from({ length: 50 }, (_, index) => ({
  x: (index * 37) % 100,
  size: 3 + (index % 4) * 2,
  duration: 9 + ((index * 7) % 9),
  delay: -((index * 3) % 12),
  drift: ((index % 5) - 2) * 25,
  isCrystal: index % 3 === 0,
}));

export default function Snowfall() {
  return (
    <div className={css.snow} aria-hidden="true">
      {FLAKES.map((flake, index) => (
        <span
          key={index}
          className={
            flake.isCrystal ? `${css.flake} ${css.crystal}` : css.flake
          }
          style={
            {
              "--x": `${flake.x}%`,
              "--size": `${flake.size}px`,
              "--duration": `${flake.duration}s`,
              "--delay": `${flake.delay}s`,
              "--drift": `${flake.drift}px`,
            } as CSSProperties
          }
        >
          {flake.isCrystal ? "❄" : null}
        </span>
      ))}
    </div>
  );
}
