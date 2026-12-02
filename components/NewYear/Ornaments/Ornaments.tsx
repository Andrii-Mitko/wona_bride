import type { CSSProperties } from "react";
import css from "./Ornaments.module.css";

const ORNAMENTS = [
  { x: 5, length: 40, color: "#e8262f", delay: 0 },
  { x: 16, length: 90, color: "#ffd76a", delay: -1 },
  { x: 29, length: 55, color: "#2fb463", delay: -2 },
  { x: 44, length: 100, color: "#4da6ff", delay: -0.5 },
  { x: 58, length: 45, color: "#e8262f", delay: -1.5 },
  { x: 72, length: 85, color: "#ffd76a", delay: -2.5 },
  { x: 85, length: 50, color: "#2fb463", delay: -0.8 },
  { x: 94, length: 95, color: "#e8262f", delay: -1.8 },
];

export default function Ornaments() {
  return (
    <div className={css.wrap} aria-hidden="true">
      {ORNAMENTS.map((item, index) => (
        <span
          key={index}
          className={css.ornament}
          style={
            {
              "--x": `${item.x}%`,
              "--length": `${item.length}px`,
              "--color": item.color,
              "--delay": `${item.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
