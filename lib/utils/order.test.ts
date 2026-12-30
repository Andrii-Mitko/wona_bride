import { describe, it, expect } from "vitest";
import {
  canTryOn,
  formatDelivery,
  formatPayment,
  getCodFee,
  getDueOnDelivery,
  getOrderDelivery,
} from "./order";

const contact = {
  name: "Олена",
  phone: "+380966715746",
  email: "olena@example.com",
};

describe("доставка й оплата в замовленні", () => {
  it("прибирає адресу, якщо обрано самовивіз", () => {
    const { delivery, payment } = getOrderDelivery({
      ...contact,
      delivery: "pickup",
      city: "Вінниця",
      address: "5",
      payment: "cod",
    });

    expect(formatDelivery(delivery)).toBe("Самовивіз із салону");
    expect(formatPayment(payment)).toBe("Оплата в салоні");
  });

  it("показує місто, відділення й оплату", () => {
    const { delivery, payment } = getOrderDelivery({
      ...contact,
      delivery: "branch",
      city: "Вінниця",
      address: "№5",
      payment: "prepaid",
    });

    expect(formatDelivery(delivery)).toBe(
      "Відділення Нової пошти: Вінниця, №5",
    );
    expect(formatPayment(payment)).toBe("Повна передоплата");
  });

  it("не ламається на старих замовленнях без доставки", () => {
    expect(formatDelivery({})).toBe("-");
    expect(formatPayment(undefined)).toBe("-");
    expect(formatPayment("partial")).toBe("Часткова передоплата");
  });

  it("рахує комісію за післяплату: 2% + 20 ₴", () => {
    expect(getCodFee(8300)).toBe(186);
  });

  it("рахує суму на пошті: залишок після 300 ₴, комісія й доставка", () => {
    expect(getDueOnDelivery(8300, 90)).toBe(8000 + 180 + 90);
  });

  it("забороняє примірку на пошті лише білим сукням", () => {
    expect(canTryOn("white")).toBe(false);
    expect(canTryOn("milk")).toBe(true);
    expect(canTryOn("black-white")).toBe(true);
  });
});
