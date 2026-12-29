import { dressColors } from "@/data/options";
import { getOptionLabel } from "@/lib/utils/dress";
import type { CartItem } from "@/types/cart";
import type { Dress } from "@/types/dress";

/** Єдиний колір підставляється сам, серед кількох його має обрати покупчиня. */
export function getItemColor(colors: string[], selected = ""): string {
  return selected || (colors.length === 1 ? colors[0] : "");
}

export function isColorAvailable(colors: string[], color: string): boolean {
  return color ? colors.includes(color) : colors.length === 0;
}

const getItemKey = (item: CartItem) =>
  [item.dress._id, item.selectedSize, item.selectedColor].join("|");

/** Звіряє кошик з актуальними даними: ціни, розміри, кольори, наявність. */
export function refreshCart(
  items: CartItem[],
  freshDresses: Dress[],
): { items: CartItem[]; notices: string[] } {
  const dressesById = new Map(freshDresses.map((dress) => [dress._id, dress]));

  const nextItems = new Map<string, CartItem>();
  const notices: string[] = [];

  for (const item of items) {
    const fresh = dressesById.get(item.dress._id);

    if (!fresh || fresh.availability === "waiting") {
      notices.push(
        `Сукню «${item.dress.name}» прибрано з кошика: вона зараз недоступна`,
      );
      continue;
    }

    if (!fresh.sizes.includes(item.selectedSize)) {
      notices.push(
        `Сукню «${fresh.name}» прибрано з кошика: розмір ${item.selectedSize} більше недоступний`,
      );
      continue;
    }

    const colors = fresh.colors ?? [];
    const color = getItemColor(colors, item.selectedColor);

    if (!isColorAvailable(colors, color)) {
      notices.push(
        color
          ? `Сукню «${fresh.name}» прибрано з кошика: колір «${getOptionLabel(dressColors, color)}» більше недоступний`
          : `Сукню «${fresh.name}» прибрано з кошика: додайте її ще раз і оберіть колір`,
      );
      continue;
    }

    if (fresh.price !== item.dress.price) {
      notices.push(
        `Ціна сукні «${fresh.name}» змінилася: тепер ${fresh.price.toLocaleString("uk-UA")} ₴`,
      );
    }

    const nextItem = { ...item, dress: fresh, selectedColor: color };

    nextItems.set(getItemKey(nextItem), nextItem);
  }

  return { items: [...nextItems.values()], notices };
}
