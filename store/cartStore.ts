"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { syncWithStorage } from "@/store/syncWithStorage";
import { CartItem } from "@/types/cart";
import { Dress } from "@/types/dress";

type CartStore = {
  items: CartItem[];

  addToCart: (dress: Dress, size: string, color: string) => void;

  removeFromCart: (id: string, size: string, color: string) => void;

  clearCart: () => void;

  setItems: (items: CartItem[]) => void;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],

      addToCart: (dress, size, color) =>
        set((state) => {
          const exists = state.items.some(
            (item) =>
              item.dress._id === dress._id &&
              item.selectedSize === size &&
              item.selectedColor === color,
          );

          if (exists) {
            return state;
          }

          return {
            items: [
              ...state.items,
              {
                dress,
                selectedSize: size,
                selectedColor: color,
                quantity: 1,
              },
            ],
          };
        }),

      removeFromCart: (id, size, color) =>
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                item.dress._id === id &&
                item.selectedSize === size &&
                item.selectedColor === color
              ),
          ),
        })),

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items }),
    }),
    {
      name: "wona-cart",
    },
  ),
);

syncWithStorage(useCartStore);
