import { describe, it, expect } from "vitest";
import { orderSchema } from "./order";

const contact = {
  name: "Олена",
  phone: "096 671 57 46",
  email: "olena@example.com",
};

function getErrors(data: Record<string, unknown>) {
  const issues =
    orderSchema.safeParse({ ...contact, ...data }).error?.issues ?? [];

  return issues.map((issue) => issue.path.join("."));
}

describe("orderSchema: доставка й оплата", () => {
  it("для самовивозу не вимагає адресу й оплату", () => {
    expect(getErrors({ delivery: "pickup" })).toEqual([]);
    expect(getErrors({ delivery: "pickup", payment: null })).toEqual([]);
  });

  it.each([
    ["branch", "5"],
    ["branch", "вул. Соборна, 12"],
    ["locker", "№ 35214"],
    ["courier", "вул. Київська, 10, кв. 4"],
  ])("приймає %s з адресою %j", (delivery, address) => {
    expect(
      getErrors({ delivery, city: "Вінниця", address, payment: "cod" }),
    ).toEqual([]);
  });

  it("показує всі незаповнені поля одразу", () => {
    expect(getErrors({ name: "", delivery: "branch", payment: null })).toEqual([
      "name",
      "city",
      "address",
      "payment",
    ]);
  });

  it.each([
    ["branch", "відділення"],
    ["locker", "   "],
    ["courier", "вул. Київська"],
    ["courier", "10"],
  ])("не приймає %s з адресою %j", (delivery, address) => {
    expect(
      getErrors({ delivery, city: "Вінниця", address, payment: "prepaid" }),
    ).toEqual(["address"]);
  });

  it("не приймає невідомі способи доставки й оплати", () => {
    expect(getErrors({})).toEqual(["delivery"]);
    expect(getErrors({ delivery: "drone" })).toEqual(["delivery"]);
    expect(
      getErrors({
        delivery: "branch",
        city: "Вінниця",
        address: "5",
        payment: "crypto",
      }),
    ).toEqual(["payment"]);
  });
});
