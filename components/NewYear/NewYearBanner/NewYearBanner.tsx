"use client";

import { useSyncExternalStore } from "react";
import {
  getSecondsToNewYear,
  getTimeLeftParts,
  isNewYearSeason,
} from "@/lib/utils/season";
import css from "./NewYearBanner.module.css";

const CHECK_INTERVAL_MS = 250;

// Поза сезоном банер прихований, тому таймер не запускаємо
const subscribe = (onChange: () => void) => {
  if (!isNewYearSeason(new Date())) {
    return () => {};
  }

  const timer = setInterval(onChange, CHECK_INTERVAL_MS);

  return () => clearInterval(timer);
};

const getSecondsLeft = () => getSecondsToNewYear(new Date());

// Сервер не знає часу відвідувача: до завантаження лише тримаємо місце
const getServerSnapshot = (): number | null => null;

export default function NewYearBanner() {
  const secondsLeft = useSyncExternalStore(
    subscribe,
    getSecondsLeft,
    getServerSnapshot,
  );

  if (secondsLeft === 0) {
    return (
      <div className={css.banner} role="note">
        <p className={css.text}>🎄 З Новим роком!</p>
      </div>
    );
  }

  const parts = secondsLeft === null ? [] : getTimeLeftParts(secondsLeft);

  return (
    <div className={css.banner} role="note">
      <p className={css.text}>
        <span>🎄 З наступаючими святами!</span>

        <span>✨ До Нового року залишилося:</span>

        <strong className={css.time}>
          {parts.slice(0, -1).join(" ")}{" "}
          <span className={css.seconds}>{parts.at(-1)}</span>
        </strong>
      </p>
    </div>
  );
}
