import { Dress } from "./dress";

export type CartItem = {
  dress: Dress;
  selectedSize: string;
  selectedColor: string;
};

export type Cart = {
  items: CartItem[];
};
