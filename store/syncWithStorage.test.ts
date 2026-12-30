import { describe, it, expect, beforeEach } from "vitest";
import { useCartStore } from "./cartStore";

const saveInAnotherTab = (items: { selectedSize: string }[]) =>
  localStorage.setItem(
    "wona-cart",
    JSON.stringify({ state: { items }, version: 0 }),
  );

const getSizes = () =>
  useCartStore.getState().items.map((item) => item.selectedSize);

describe("syncWithStorage", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it("підхоплює кошик, коли «Назад» показує стару копію сторінки", () => {
    saveInAnotherTab([{ selectedSize: "S" }, { selectedSize: "M" }]);

    window.dispatchEvent(
      Object.assign(new Event("pageshow"), { persisted: true }),
    );

    expect(getSizes()).toEqual(["S", "M"]);
  });

  it("підхоплює зміни з іншої вкладки", () => {
    saveInAnotherTab([{ selectedSize: "L" }]);

    window.dispatchEvent(
      Object.assign(new Event("storage"), { key: "wona-cart" }),
    );

    expect(getSizes()).toEqual(["L"]);
  });

  it("не реагує на чужі записи", () => {
    saveInAnotherTab([{ selectedSize: "L" }]);

    window.dispatchEvent(Object.assign(new Event("storage"), { key: "other" }));

    expect(getSizes()).toEqual([]);
  });
});
