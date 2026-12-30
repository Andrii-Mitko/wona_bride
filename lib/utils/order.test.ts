import { describe, it, expect } from "vitest";
import {
  formatDelivery,
  formatPayment,
  getCodFee,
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
      payment: "partial",
    });

    expect(formatDelivery(delivery)).toBe(
      "Відділення Нової пошти: Вінниця, №5",
    );
    expect(formatPayment(payment)).toBe("Часткова передоплата");
  });

  it("не ламається на старих замовленнях без доставки", () => {
    expect(formatDelivery({})).toBe("-");
    expect(formatPayment(undefined)).toBe("-");
  });

  it("рахує комісію за післяплату: 2% + 20 ₴", () => {
    expect(getCodFee(8300)).toBe(186);
  });
});
