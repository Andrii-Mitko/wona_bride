"use client";

import { useEffect } from "react";
import Link from "next/link";
import css from "./ErrorState.module.css";

type Props = {
  error: Error & { digest?: string };
  onRetry: () => void;
};

export default function ErrorState({ error, onRetry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className={css.section}>
      <div className={css.container}>
        <h1 className={css.title}>Щось пішло не так</h1>

        <p className={css.text}>
          Сторінку не вдалося завантажити. Спробуйте ще раз або перейдіть до
          каталогу.
        </p>

        <div className={css.actions}>
          <button type="button" className={css.primaryButton} onClick={onRetry}>
            Спробувати ще раз
          </button>

          <Link href="/catalog" className={css.secondaryButton}>
            До каталогу
          </Link>
        </div>

        <p className={css.contact}>
          Потрібна допомога? Зателефонуйте:{" "}
          <a href="tel:+380966715746" className={css.phone}>
            +38 (096) 671 57 46
          </a>
        </p>
      </div>
    </section>
  );
}
