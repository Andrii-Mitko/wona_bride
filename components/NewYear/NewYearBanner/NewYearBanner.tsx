"use client";

import { useSyncExternalStore } from "react";
import css from "./NewYearBanner.module.css";

const DAY_MS = 24 * 60 * 60 * 1000;

const dayForms: Record<string, string> = {
  one: "день",
  few: "дні",
  many: "днів",
  other: "днів",
};

const getDaysLeft = (): number | null => {
  const now = new Date();

  // У січні відлік уже не показуємо
  if (now.getMonth() === 0) return null;

  const target = new Date(now.getFullYear() + 1, 0, 1);

  return Math.ceil((target.getTime() - now.getTime()) / DAY_MS);
};

// Дата не змінюється сама по собі, підписка не потрібна
const subscribe = () => () => {};

// На сервері повертаємо null, щоб гідратація збігалась
const getServerSnapshot = (): number | null => null;

export default function NewYearBanner() {
  const daysLeft = useSyncExternalStore(
    subscribe,
    getDaysLeft,
    getServerSnapshot,
  );

  const word =
    daysLeft !== null
      ? dayForms[new Intl.PluralRules("uk").select(daysLeft)]
      : "";

  return (
    <div className={css.banner} role="note">
      <p className={css.text}>
        <span>🎄 З наступаючими святами!</span>

        {daysLeft !== null && (
          <span>
            ✨ До Нового року залишилося:{" "}
            <strong>
              {daysLeft} {word}
            </strong>{" "}
            ✨
          </span>
        )}
      </p>
    </div>
  );
}
