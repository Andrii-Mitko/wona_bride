import { dressColors } from "@/data/options";
import { getOptionLabel } from "@/lib/utils/dress";
import css from "./ColorSelector.module.css";

type Props = {
  colors: string[];
  selected: string;
  onSelect: (color: string) => void;
};

function getSwatch(value: string): string {
  const color = dressColors.find((option) => option.value === value);
  const main = color?.hex ?? "#ffffff";

  return `linear-gradient(135deg, ${main} 50%, ${color?.accent ?? main} 50%)`;
}

export default function ColorSelector({ colors, selected, onSelect }: Props) {
  return (
    <div className={css.wrapper}>
      <h3 className={css.title}>Оберіть колір</h3>

      <div className={css.list}>
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            aria-pressed={color === selected}
            onClick={() => onSelect(color)}
            className={`${css.item} ${color === selected ? css.active : ""}`}
          >
            <span
              className={css.swatch}
              style={{ backgroundImage: getSwatch(color) }}
            />
            {getOptionLabel(dressColors, color)}
          </button>
        ))}
      </div>
    </div>
  );
}
