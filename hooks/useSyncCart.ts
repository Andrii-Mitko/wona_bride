"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useCartStore } from "@/store/cartStore";
import type { CartItem } from "@/types/cart";
import type { Dress } from "@/types/dress";

async function fetchFreshDresses(ids: string[]): Promise<Dress[]> {
  const response = await fetch("/api/cart", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error("Cart sync failed");
  }

  return (await response.json()) as Dress[];
}

// Оновлює кошик даними з сервера: актуальні ціни, прибирає недоступні сукні й розміри.
export function useSyncCart() {
  const [isSyncing, setIsSyncing] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function sync() {
      try {
        const ids = [
          ...new Set(
            useCartStore.getState().items.map((item) => item.dress._id),
          ),
        ];

        if (ids.length === 0) {
          return;
        }

        const freshDresses = await fetchFreshDresses(ids);

        if (cancelled) {
          return;
        }

        const dressesById = new Map(
          freshDresses.map((dress) => [dress._id, dress]),
        );

        const nextItems: CartItem[] = [];
        const notices: string[] = [];

        // Беремо кошик заново: поки йшов запит, покупець міг щось видалити.
        for (const item of useCartStore.getState().items) {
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

          if (fresh.price !== item.dress.price) {
            notices.push(
              `Ціна сукні «${fresh.name}» змінилася: тепер ${fresh.price.toLocaleString("uk-UA")} ₴`,
            );
          }

          nextItems.push({ ...item, dress: fresh });
        }

        useCartStore.getState().setItems(nextItems);

        notices.forEach((notice) => toast(notice, { icon: "ℹ️" }));
      } catch (error) {
        // Не страшно: сервер однаково перевірить ціни під час оформлення.
        console.error(error);
      } finally {
        if (!cancelled) {
          setIsSyncing(false);
        }
      }
    }

    sync();

    return () => {
      cancelled = true;
    };
  }, []);

  return { isSyncing };
}
