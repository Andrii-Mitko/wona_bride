"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Modal from "@/components/Modal/Modal";
import Spinner from "@/components/Spinner/Spinner";

import css from "./AppointmentModal.module.css";

// Форма завантажується лише після натискання кнопки.
const AppointmentForm = dynamic(
  () => import("@/components/AppointmentForm/AppointmentForm"),
  { ssr: false, loading: () => <Spinner /> },
);

type Props = {
  dressName?: string;
  sizes?: string[];
  sizeType?: "letter" | "women" | "kids";
  className?: string;
};

export default function AppointmentModal({
  dressName,
  sizes,
  sizeType,
  className,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        className={className ?? css.button}
        onClick={() => setIsOpen(true)}
      >
        Записатися на примірку
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <AppointmentForm
          dressName={dressName}
          sizes={sizes}
          sizeType={sizeType}
        />
      </Modal>
    </>
  );
}
