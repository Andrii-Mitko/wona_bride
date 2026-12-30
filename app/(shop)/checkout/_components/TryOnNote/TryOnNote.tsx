import { dressColors } from "@/data/options";
import { getOptionLabel } from "@/lib/utils/dress";
import { canTryOn } from "@/lib/utils/order";
import type { CartItem } from "@/types/cart";
import css from "./TryOnNote.module.css";

type Props = {
  items: CartItem[];
  isBranch: boolean;
};

export default function TryOnNote({ items, isBranch }: Props) {
  const isAllowed = (item: CartItem) => canTryOn(item.selectedColor);
  const hasAllowed = items.some(isAllowed);
  const hasForbidden = !items.every(isAllowed);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className={css.wrapper}>
      <p className={css.title}>Примірка під час отримання</p>

      {isBranch && (
        <ul className={css.list}>
          {items.map((item) => (
            <li
              key={`${item.dress._id}-${item.selectedSize}-${item.selectedColor}`}
              className={isAllowed(item) ? css.allowed : css.forbidden}
            >
              {item.dress.name}
              {item.selectedColor &&
                `, ${getOptionLabel(dressColors, item.selectedColor).toLowerCase()}`}
              : {isAllowed(item) ? "можна приміряти" : "без примірки"}
            </li>
          ))}
        </ul>
      )}

      {hasAllowed && (
        <p>
          {isBranch
            ? "Якщо сукня не підійде, повернемо передоплату за вирахуванням вартості доставки."
            : "Щоб приміряти сукню, оберіть доставку у відділення Нової пошти."}
        </p>
      )}

      {hasForbidden && (
        <p>Білі сукні можна приміряти лише в нашому салоні в Барі.</p>
      )}
    </div>
  );
}
