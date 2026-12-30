import { describe, it, expect } from "vitest";
import { appointmentSchema } from "./appointment";
import { createOrderSchema, orderSchema } from "./order";
import {
  BLOCKED_PHONE_MESSAGE,
  getCountryName,
  getPhoneCountry,
  phoneSchema,
} from "./phone";

const NORMALIZED = "+380966715746";

function getError(phone: string): string | undefined {
  return phoneSchema.safeParse(phone).error?.issues[0]?.message;
}

describe("phoneSchema: українські номери", () => {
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
});

describe("phoneSchema: номери інших країн", () => {
  it.each([
    ["+48 512 345 678", "+48512345678"],
    ["0048 512 345 678", "+48512345678"],
    ["+49 1511 2345678", "+4915112345678"],
    ["+44 (0)20 7946 0958", "+442079460958"],
    ["+1 212 555 0123", "+12125550123"],
    ["+373 601 23 456", "+37360123456"],
    ["+7 701 123 45 67", "+77011234567"],
    ["8 701 123 45 67", "+77011234567"],
  ])("приймає %j", (phone, expected) => {
    expect(phoneSchema.parse(phone)).toBe(expected);
  });
});

describe("phoneSchema: російські номери", () => {
  it.each([
    "+7 916 123 45 67",
    "8 (916) 123-45-67",
    "79161234567",
    "007 916 123 45 67",
    "+7 495 123 45 67",
    "+7 916",
  ])("відхиляє %j з окремим повідомленням", (phone) => {
    expect(getError(phone)).toBe(BLOCKED_PHONE_MESSAGE);
  });
});

describe("phoneSchema: номери без плюса", () => {
  it.each([
    "7 9",
    "7 916 123 45",
    "7 916 123 45 67",
    "7 495 123 45 67",
    "7 351 123 45 67",
    "8 9",
    "8 495 123 45 67",
    "8 800 555 35 35",
  ])("відхиляє російський %j", (phone) => {
    expect(getError(phone)).toBe(BLOCKED_PHONE_MESSAGE);
  });

  it.each([
    ["73 123 45 67", "+380731234567"],
    ["77 123 45 67", "+380771234567"],
    ["8 073 123 45 67", "+380731234567"],
    ["7 701 123 45 67", "+77011234567"],
  ])("приймає %j", (phone, expected) => {
    expect(phoneSchema.parse(phone)).toBe(expected);
  });

  it.each(["7", "8", "73"])("не вгадує країну для %j", (phone) => {
    expect(getPhoneCountry(phone)).toBeUndefined();
  });
});

describe("phoneSchema: помилки", () => {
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
    "+48 512 345 67",
    "+48 512 345 6789",
    "+999 123 456 789",
    "096 671 57 46, 097 671 57 46",
  ])("відхиляє %j", (phone) => {
    expect(getError(phone)).toMatch(/^Перевірте номер/);
  });
});

describe("getPhoneCountry", () => {
  it.each([
    ["0", "UA"],
    ["096 671", "UA"],
    ["+380", "UA"],
    ["80 96", "UA"],
    ["+48", "PL"],
    ["0048 5", "PL"],
    ["+7 9", "RU"],
    ["+7 7", "KZ"],
  ])("визначає країну під час введення: %j", (phone, country) => {
    expect(getPhoneCountry(phone)).toBe(country);
  });

  it.each(["", "+", "+7", "+4", "5", "abc", "+48 abc"])(
    "не вгадує країну для %j",
    (phone) => {
      expect(getPhoneCountry(phone)).toBeUndefined();
    },
  );

  it("показує назву країни українською", () => {
    expect(getCountryName("PL")).toBe("Польща");
    expect(getCountryName("UA")).toBe("Україна");
  });
});

describe("номер телефону у формах", () => {
  const customer = {
    name: "Олена",
    phone: "096 671 57 46",
    email: "olena@example.com",
    delivery: "pickup",
  };

  const items = [{ dressId: "1", size: "S" }];

  it("однаково зберігається в записі та замовленні", () => {
    const appointment = appointmentSchema.parse({
      name: "Олена",
      phone: "+38 (096) 671 57 46",
      privacy: true,
    });

    const order = createOrderSchema.parse({ customer, items });

    expect(appointment.phone).toBe(NORMALIZED);
    expect(orderSchema.parse(customer).phone).toBe(NORMALIZED);
    expect(order.customer.phone).toBe(NORMALIZED);
  });

  it.each(["aaaaaaaaaa", "+7 916 123 45 67"])(
    "не дає оформити замовлення з номером %j",
    (phone) => {
      const result = createOrderSchema.safeParse({
        customer: { ...customer, phone },
        items,
      });

      expect(result.success).toBe(false);
    },
  );
});
