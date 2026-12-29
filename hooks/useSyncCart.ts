"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { refreshCart } from "@/lib/utils/cart";
import { useCartStore } from "@/store/cartStore";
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

// Оновлює кошик даними з сервера: актуальні ціни, прибирає недоступні сукні, розміри й кольори.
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

        // Беремо кошик заново: поки йшов запит, покупець міг щось видалити.
        const { items, notices } = refreshCart(
          useCartStore.getState().items,
          freshDresses,
        );

        useCartStore.getState().setItems(items);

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
