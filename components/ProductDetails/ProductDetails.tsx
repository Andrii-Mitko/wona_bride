"use client";

import AppointmentModal from "@/components/AppointmentModal/AppointmentModal";
import {
  dressCategories,
  dressColors,
  dressFabrics,
  dressStyles,
} from "@/data/options";
import { getItemColor, isColorAvailable } from "@/lib/utils/cart";
import { parseDescription } from "@/lib/utils/description";
import { formatLabels } from "@/lib/utils/dress";
import { Dress } from "@/types/dress";
import css from "./ProductDetails.module.css";
import ColorSelector from "@/components/ColorSelector/ColorSelector";
import SizeChart from "@/components/SizeChart/SizeChart";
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
  const [pickedColor, setPickedColor] = useState("");
  const [hintId, setHintId] = useState<number | null>(null);
  const addToCart = useCartStore((state) => state.addToCart);

  const { text, sizeChart } = parseDescription(dress.description);

  const selectedColor = getItemColor(dress.colors, pickedColor);

  const isColorMissing = !isColorAvailable(dress.colors, selectedColor);

  useEffect(() => {
    if (hintId === null) {
      return;
    }

    const timer = setTimeout(() => setHintId(null), 3000);

    return () => clearTimeout(timer);
  }, [hintId]);

  const handleColorSelect = (color: string) => {
    setPickedColor(color);
    setHintId(null);
  };

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    setHintId(null);
  };

  const handleAddToCart = () => {
    if (isColorMissing || !selectedSize) {
      setHintId(Date.now());
      return;
    }

    addToCart(dress, selectedSize, selectedColor);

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

          <strong>{formatLabels(dressCategories, dress.category)}</strong>
        </div>

        <div className={css.specItem}>
          <span>Фасон</span>

          <strong>{formatLabels(dressStyles, dress.style)}</strong>
        </div>

        {dress.colors.length <= 1 && (
          <div className={css.specItem}>
            <span>Колір</span>

            <strong>
              {formatLabels(dressColors, dress.colors) ||
                "Уточнюйте у менеджера"}
            </strong>
          </div>
        )}

        <div className={css.specItem}>
          <span>Матеріал</span>

          <strong>{formatLabels(dressFabrics, dress.fabric)}</strong>
        </div>
      </div>

      {text && <p className={css.description}>{text}</p>}

      {dress.colors.length > 1 && (
        <ColorSelector
          colors={dress.colors}
          selected={selectedColor}
          onSelect={handleColorSelect}
        />
      )}

      <h2 className={css.subtitle}>Розміри</h2>

      {sizeChart.length > 0 && <SizeChart rows={sizeChart} />}

      <SizeSelector sizes={dress.sizes} onSelect={handleSizeSelect} />

      {dress.availability !== "waiting" && (
        <div className={css.cartAction}>
          {hintId !== null && (
            <p key={hintId} className={css.sizeHint} role="alert">
              {isColorMissing
                ? selectedSize
                  ? "Оберіть колір сукні"
                  : "Оберіть колір і розмір сукні"
                : "Оберіть розмір сукні, який вам підходить"}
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
