import { describe, it, expect } from "vitest";
import type { CartItem } from "@/types/cart";
import type { Dress } from "@/types/dress";
import { getItemColor, isColorAvailable, refreshCart } from "./cart";

const mockDress = (data: Partial<Dress> = {}): Dress => ({
  _id: "1",
  name: "Сукня 1",
  slug: "suknya-1",
  article: "A-1",
  price: 5000,
  images: [],
  category: [],
  style: [],
  colors: ["white", "black"],
  fabric: [],
  sizeType: "letter",
  sizes: ["S", "M"],
  isPopular: false,
  availability: "available",
  createdAt: "",
  updatedAt: "",
  ...data,
});

const mockItem = (selectedColor: string, dress = mockDress()): CartItem => ({
  dress,
  selectedSize: "M",
  selectedColor,
});

describe("вибір кольору", () => {
  it("вимагає колір, якщо їх кілька", () => {
    const colors = ["white", "black"];

    expect(isColorAvailable(colors, getItemColor(colors))).toBe(false);
    expect(isColorAvailable(colors, getItemColor(colors, "black"))).toBe(true);
  });

  it("не приймає колір, якого немає в сукні", () => {
    expect(isColorAvailable(["white", "black"], "red")).toBe(false);
    expect(isColorAvailable(["white"], "red")).toBe(false);
  });

  it("підставляє єдиний колір сам", () => {
    expect(getItemColor(["black"])).toBe("black");
  });

  it("не вимагає колір, якщо він не вказаний у сукні", () => {
    expect(isColorAvailable([], getItemColor([]))).toBe(true);
  });
});

describe("refreshCart", () => {
  it("лишає два кольори однієї сукні окремими товарами", () => {
    const { items, notices } = refreshCart(
      [mockItem("white"), mockItem("black")],
      [mockDress()],
    );

    expect(items.map((item) => item.selectedColor)).toEqual(["white", "black"]);
    expect(notices).toEqual([]);
  });

  it("просить обрати колір, якщо товар додано без нього", () => {
    const { items, notices } = refreshCart([mockItem("")], [mockDress()]);

    expect(items).toEqual([]);
    expect(notices[0]).toContain("оберіть колір");
  });

  it("прибирає колір, якого більше немає", () => {
    const { items, notices } = refreshCart(
      [mockItem("black")],
      [mockDress({ colors: ["white"] })],
    );

    expect(items).toEqual([]);
    expect(notices[0]).toContain("колір «Чорний» більше недоступний");
  });

  it("підставляє єдиний колір і не дублює товар", () => {
    const { items } = refreshCart(
      [mockItem(""), mockItem("white")],
      [mockDress({ colors: ["white"] })],
    );

    expect(items.map((item) => item.selectedColor)).toEqual(["white"]);
  });

  it("оновлює ціну й прибирає недоступні сукні та розміри", () => {
    const priceChange = refreshCart(
      [mockItem("white")],
      [mockDress({ price: 6000 })],
    );

    expect(priceChange.items[0].dress.price).toBe(6000);
    expect(priceChange.notices).toHaveLength(1);

    for (const fresh of [
      [],
      [mockDress({ availability: "waiting" })],
      [mockDress({ sizes: ["S"] })],
    ]) {
      expect(refreshCart([mockItem("white")], fresh).items).toEqual([]);
    }
  });
});
