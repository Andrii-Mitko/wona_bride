"use client";

import AppointmentModal from "@/components/AppointmentModal/AppointmentModal";
import { categoryLabels, styleLabels } from "@/lib/utils/dress";
import { Dress } from "@/types/dress";
import css from "./ProductDetails.module.css";
import SizeSelector from "@/components/SizeSelector/SizeSelector";
import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import toast from "react-hot-toast";
import ShareButton from "@/components/ShareButton/ShareButton";
import ProductTrust from "@/components/ProductTrust/ProductTrust";
import AskQuestionButton from "@/components/AskQuestionButton/AskQuestionButton";
import WishlistButton from "@/components/WishlistButton/WishlistButton";

type Props = {
  dress: Dress;
};

export default function ProductDetails({ dress }: Props) {
  const [selectedSize, setSelectedSize] = useState("");
  const [sizeHintId, setSizeHintId] = useState<number | null>(null);
  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    if (sizeHintId === null) {
      return;
    }

    const timer = setTimeout(() => setSizeHintId(null), 3000);

    return () => clearTimeout(timer);
  }, [sizeHintId]);

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    setSizeHintId(null);
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeHintId(Date.now());
      return;
    }

    addToCart(dress, selectedSize);

    toast.success("Сукню додано в кошик 🛒");
  };

  return (
    <div className={css.content}>
      <div className={css.titleRow}>
        <h1 className={css.title}>{dress.name}</h1>

        <WishlistButton dress={dress} variant="inline" />
      </div>

      <p className={css.price}>{dress.price.toLocaleString("uk-UA")} ₴</p>

      <div
        className={`${css.availability} ${
          dress.availability === "available"
            ? css.available
            : dress.availability === "order"
              ? css.order
              : css.waiting
        }`}
      >
        {dress.availability === "available" && "🟢 Є в наявності"}

        {dress.availability === "order" && "🟡 Під замовлення"}

        {dress.availability === "waiting" && "🔴 Модель очікується"}
      </div>
      <div className={css.specifications}>
        <div className={css.specItem}>
          <span>Артикул</span>
          <strong>{dress.article}</strong>
        </div>

        <div className={css.specItem}>
          <span>Категорія</span>

          <strong>
            {dress.category
              .map((category) => categoryLabels[category])
              .join(", ")}
          </strong>
        </div>

        <div className={css.specItem}>
          <span>Фасон</span>

          <strong>
            {dress.style.map((style) => styleLabels[style]).join(", ")}
          </strong>
        </div>

        <div className={css.specItem}>
          <span>Колір</span>

          <strong>{dress.color}</strong>
        </div>

        <div className={css.specItem}>
          <span>Матеріал</span>

          <strong>{dress.fabric.join(", ")}</strong>
        </div>
      </div>

      <p className={css.description}>{dress.description}</p>

      <h2 className={css.subtitle}>Розміри</h2>

      <SizeSelector sizes={dress.sizes} onSelect={handleSizeSelect} />

      {dress.availability !== "waiting" && (
        <div className={css.cartAction}>
          {sizeHintId !== null && (
            <p key={sizeHintId} className={css.sizeHint} role="alert">
              Оберіть розмір сукні, який вам підходить
            </p>
          )}

          <button
            type="button"
            className={css.addToCart}
            onClick={handleAddToCart}
          >
            🛒 Додати в кошик
          </button>
        </div>
      )}
      <ShareButton title={dress.name} />
      <ProductTrust />
      <AskQuestionButton dressName={dress.name} />
      {dress.availability === "available" && (
        <AppointmentModal
          dressName={dress.name}
          sizes={dress.sizes}
          sizeType={dress.sizeType}
        />
      )}

      {dress.availability === "waiting" && (
        <div className={css.waitingInfo}>
          Ця модель зараз очікується.
          <br />
          Незабаром вона буде доступна.
        </div>
      )}
    </div>
  );
}
