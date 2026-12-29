import {
  BLOCKED_PHONE_MESSAGE,
  getCountryName,
  getPhoneCountry,
  isBlockedCountry,
} from "@/lib/validation/phone";
import css from "./PhoneHint.module.css";

type Props = {
  phone?: string;
  error?: string;
};

export default function PhoneHint({ phone = "", error }: Props) {
  const country = getPhoneCountry(phone);
  const message = isBlockedCountry(country) ? BLOCKED_PHONE_MESSAGE : error;

  if (message) {
    return (
      <span className={css.error} role="alert">
        {message}
      </span>
    );
  }

  if (!country) {
    return null;
  }

  return (
    <span className={css.country} role="status">
      Країна: {getCountryName(country)}
    </span>
  );
}
