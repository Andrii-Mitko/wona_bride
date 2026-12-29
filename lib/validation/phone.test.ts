import { describe, it, expect } from "vitest";
import { appointmentSchema } from "./appointment";
import { createOrderSchema, orderSchema } from "./order";
import { phoneSchema } from "./phone";

const NORMALIZED = "+380966715746";

describe("phoneSchema", () => {
  it.each([
    "+380 96 671 57 46",
    "+38 (096) 671 57 46",
    "096 671 57 46",
    "096-671-57-46",
    "0966715746",
    "+380966715746",
    "380966715746",
    "8 (096) 671-57-46",
    "+380 096 671 57 46",
    "  096.671.57.46  ",
    "096\u00a0671\u00a057\u00a046",
    "\u202a+38 096 671 57 46\u202c",
  ])("приймає %j і зберігає в одному вигляді", (phone) => {
    expect(phoneSchema.parse(phone)).toBe(NORMALIZED);
  });

  it("не змінює вже приведений номер", () => {
    expect(phoneSchema.parse(phoneSchema.parse(NORMALIZED))).toBe(NORMALIZED);
  });

  it("приймає міський номер", () => {
    expect(phoneSchema.parse("(04341) 2-12-34")).toBe("+380434121234");
  });

  it.each([
    "",
    "   ",
    "aaaaaaaaaa",
    "096 671 57 4a",
    "096 671 57 46 дім",
    "096 671 57 4",
    "096 671 57 466",
    "1234567890",
    "0000000000",
    "+48 512 345 678",
    "096 671 57 46, 097 671 57 46",
  ])("відхиляє %j", (phone) => {
    expect(phoneSchema.safeParse(phone).success).toBe(false);
  });
});

describe("номер телефону у формах", () => {
  const customer = {
    name: "Олена",
    phone: "096 671 57 46",
    email: "olena@example.com",
  };

  it("однаково зберігається в записі та замовленні", () => {
    const appointment = appointmentSchema.parse({
      name: "Олена",
      phone: "+38 (096) 671 57 46",
      privacy: true,
    });

    const order = createOrderSchema.parse({
      customer,
      items: [{ dressId: "1", size: "S" }],
    });

    expect(appointment.phone).toBe(NORMALIZED);
    expect(orderSchema.parse(customer).phone).toBe(NORMALIZED);
    expect(order.customer.phone).toBe(NORMALIZED);
  });

  it("не дає оформити замовлення з літерами замість номера", () => {
    const result = createOrderSchema.safeParse({
      customer: { ...customer, phone: "aaaaaaaaaa" },
      items: [{ dressId: "1", size: "S" }],
    });

    expect(result.success).toBe(false);
  });
});
