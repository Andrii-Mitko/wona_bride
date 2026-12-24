import { HONEYPOT_FIELD } from "@/lib/honeypot";
import css from "./HoneypotField.module.css";

export default function HoneypotField() {
  return (
    <div className={css.field} aria-hidden="true">
      <label>
        Website
        <input
          type="text"
          name={HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </label>
    </div>
  );
}
