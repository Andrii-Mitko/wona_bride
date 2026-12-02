import css from "./FestiveCorner.module.css";

export default function FestiveCorner() {
  return (
    <div className={css.corner} aria-hidden="true">
      <span className={css.tree}>🎄</span>
      <span className={css.gift}>🎁</span>
    </div>
  );
}
