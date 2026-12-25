"use client";

import { useSyncExternalStore } from "react";
import css from "./NewYearBanner.module.css";

type PluralForms = Record<string, string>;

const MINUTE_MS = 60 * 1000;
const MINUTES_IN_HOUR = 60;
const MINUTES_IN_DAY = 24 * MINUTES_IN_HOUR;

const dayForms: PluralForms = {
  one: "день",
  few: "дні",
  many: "днів",
  other: "днів",
};

const hourForms: PluralForms = {
  one: "година",
  few: "години",
  many: "годин",
  other: "годин",
};

const minuteForms: PluralForms = {
  one: "хвилина",
  few: "хвилини",
  many: "хвилин",
  other: "хвилин",
};

const pluralRules = new Intl.PluralRules("uk");

const withWord = (value: number, forms: PluralForms) =>
  `${value} ${forms[pluralRules.select(value)]}`;

const getMinutesLeft = (): number | null => {
  const now = new Date();

  // У січні відлік уже не показуємо
  if (now.getMonth() === 0) return null;

  const target = new Date(now.getFullYear() + 1, 0, 1);

  return Math.ceil((target.getTime() - now.getTime()) / MINUTE_MS);
};

const formatTimeLeft = (minutesLeft: number): string => {
  const days = Math.floor(minutesLeft / MINUTES_IN_DAY);
  const hours = Math.floor((minutesLeft % MINUTES_IN_DAY) / MINUTES_IN_HOUR);
  const minutes = minutesLeft % MINUTES_IN_HOUR;

  const parts = [withWord(minutes, minuteForms)];

  if (days > 0 || hours > 0) parts.unshift(withWord(hours, hourForms));
  if (days > 0) parts.unshift(withWord(days, dayForms));

  return parts.join(" ");
};

// Перевіряємо час щосекунди, але перемальовуємо лише коли змінилась хвилина
const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 1000);

  return () => clearInterval(timer);
};

// На сервері повертаємо null, щоб гідратація збігалась
const getServerSnapshot = (): number | null => null;

export default function NewYearBanner() {
  const minutesLeft = useSyncExternalStore(
    subscribe,
    getMinutesLeft,
    getServerSnapshot,
  );

  return (
    <div className={css.banner} role="note">
      <p className={css.text}>
        <span>🎄 З наступаючими святами!</span>

        {minutesLeft !== null && (
          <span>
            ✨ До Нового року залишилося:{" "}
            <strong>{formatTimeLeft(minutesLeft)}</strong> ✨
          </span>
        )}
      </p>
    </div>
  );
}
