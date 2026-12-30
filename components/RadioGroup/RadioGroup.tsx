import type { UseFormRegisterReturn } from "react-hook-form";
import css from "./RadioGroup.module.css";

type Option = {
  value: string;
  label: string;
  note: string;
};

type Props = {
  title: string;
  options: readonly Option[];
  registration: UseFormRegisterReturn;
  error?: string;
};

export default function RadioGroup({
  title,
  options,
  registration,
  error,
}: Props) {
  return (
    <fieldset className={css.wrapper}>
      <legend className={css.title}>{title}</legend>

      {options.map((option) => (
        <label key={option.value} className={css.item}>
          <input
            type="radio"
            value={option.value}
            className={css.radio}
            {...registration}
          />

          <span>
            {option.label}
            <span className={css.note}>{option.note}</span>
          </span>
        </label>
      ))}

      {error && (
        <p className={css.error} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
