import {
  AsYouType,
  parsePhoneNumberFromString,
  type CountryCode,
  type PhoneNumber,
} from "libphonenumber-js";
import { z } from "zod";

const DEFAULT_COUNTRY: CountryCode = "UA";
const BLOCKED_COUNTRY: CountryCode = "RU";

const UKRAINIAN_NUMBER_LENGTH = 9;

export const BLOCKED_PHONE_MESSAGE =
  "Від фашистських організацій номери не приймаються";

// \u00a0 — нерозривний пробіл, щоб номер не переносився на два рядки.
const INVALID_PHONE_MESSAGE =
  "Перевірте номер. Для України: 096\u00a0123\u00a045\u00a067, для інших країн: +48\u00a0512\u00a0345\u00a0678";

/** Прибирає роздільники й приводить звичні способи набору до вигляду з плюсом. */
function toInternational(value: string): string {
  return (
    value
      // Літери залишаємо, щоб номер із ними не пройшов перевірку.
      .replace(/[^\p{L}\d+]/gu, "")
      // 0048… → +48…
      .replace(/^00/, "+")
      // 8 096… → +380 96…
      .replace(/^80(?=[3-9]\d{8}$)/, "+380")
      // 7 916… → +7 916… Виняток — українські 73… і 77… без нуля (9 цифр).
      .replace(/^7(?![37]\d{0,7}$)/, "+7")
      // 8 916… → +7 916…
      .replace(/^8(?=[34789])/, "+7")
  );
}

function parsePhone(value: string): PhoneNumber | undefined {
  const phone = parsePhoneNumberFromString(toInternational(value), {
    defaultCountry: DEFAULT_COUNTRY,
    extract: false,
  });

  if (!phone?.isValid()) {
    return undefined;
  }

  // Бібліотека приймає українські номери із зайвою цифрою.
  if (
    phone.country === DEFAULT_COUNTRY &&
    phone.nationalNumber.length !== UKRAINIAN_NUMBER_LENGTH
  ) {
    return undefined;
  }

  return phone;
}

/** Країна номера. Працює і під час введення, коли номер ще неповний. */
export function getPhoneCountry(value: string): CountryCode | undefined {
  const phone = toInternational(value);

  if (!/^(?:\+|0|38|80)\d*$/.test(phone)) {
    return undefined;
  }

  const formatter = new AsYouType(DEFAULT_COUNTRY);

  formatter.input(phone);

  return formatter.getCountry();
}

export function isBlockedCountry(country: CountryCode | undefined): boolean {
  return country === BLOCKED_COUNTRY;
}

export function getCountryName(country: CountryCode): string {
  return (
    new Intl.DisplayNames(["uk"], { type: "region" }).of(country) ?? country
  );
}

/** Правильний номер повертає у вигляді +380966715746, інший — без роздільників. */
export function normalizePhone(value: string): string {
  return parsePhone(value)?.number ?? toInternational(value);
}

export const phoneSchema = z
  .string()
  .overwrite(normalizePhone)
  .superRefine((phone, ctx) => {
    if (isBlockedCountry(getPhoneCountry(phone))) {
      ctx.addIssue({ code: "custom", message: BLOCKED_PHONE_MESSAGE });
    } else if (!parsePhone(phone)) {
      ctx.addIssue({ code: "custom", message: INVALID_PHONE_MESSAGE });
    }
  });
