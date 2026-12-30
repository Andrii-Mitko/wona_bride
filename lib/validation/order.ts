import { z } from "zod";
import { deliveryMethods, paymentMethods } from "@/data/delivery";
import { phoneSchema } from "@/lib/validation/phone";

const ADDRESS_RULES = {
  branch: {
    pattern: /\d/,
    message: "Вкажіть номер або адресу відділення",
  },
  locker: {
    pattern: /\d/,
    message: "Вкажіть номер або адресу поштомата",
  },
  courier: {
    pattern: /(?=.*\p{L})(?=.*\d)/u,
    message: "Вкажіть вулицю та номер будинку",
  },
};

export const orderSchema = z
  .object({
    name: z.string().min(2, "Введіть ваше ім'я"),

    phone: phoneSchema,

    email: z.string().email("Введіть правильний Email"),

    comment: z.string().optional(),

    delivery: z.enum(
      deliveryMethods.map((method) => method.value),
      "Оберіть спосіб доставки",
    ),

    city: z.string().trim().max(100, "Занадто довга назва").optional(),

    address: z.string().trim().max(200, "Занадто довга адреса").optional(),

    payment: z.enum(paymentMethods.map((method) => method.value)).nullish(),
  })
  .superRefine(({ delivery, city, address, payment }, ctx) => {
    if (delivery === "pickup") {
      return;
    }

    const addError = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (!/\p{L}{2}/u.test(city ?? "")) {
      addError("city", "Вкажіть місто або село");
    }

    if (!ADDRESS_RULES[delivery].pattern.test(address ?? "")) {
      addError("address", ADDRESS_RULES[delivery].message);
    }

    if (!payment) {
      addError("payment", "Оберіть спосіб оплати");
    }
  });

export type OrderFormData = z.infer<typeof orderSchema>;

export const createOrderSchema = z.object({
  customer: orderSchema,

  items: z
    .array(
      z.object({
        dressId: z.string().min(1),
        size: z.string().min(1),
        color: z.string().optional(),
      }),
    )
    .min(1, "Кошик порожній")
    .max(10, "Забагато товарів у замовленні"),

  idempotencyKey: z.uuid().optional(),
});

export type CreateOrderData = z.infer<typeof createOrderSchema>;
