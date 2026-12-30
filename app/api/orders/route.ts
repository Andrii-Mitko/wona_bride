import { NextResponse, after } from "next/server";
import { isValidObjectId } from "mongoose";
import { sendTelegram } from "@/lib/telegram";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import DressModel from "@/models/DressModel";
import { createOrderSchema } from "@/lib/validation/order";
import { dressColors } from "@/data/options";
import { getItemColor, isColorAvailable } from "@/lib/utils/cart";
import { getOptionLabel } from "@/lib/utils/dress";
import {
  canTryOn,
  formatDelivery,
  formatPayment,
  getOrderDelivery,
} from "@/lib/utils/order";
import {
  RATE_LIMITS,
  getClientIp,
  hitRateLimit,
  tooManyRequests,
} from "@/lib/rateLimit";
import { isHoneypotFilled } from "@/lib/honeypot";

type DressForOrder = {
  _id: { toString(): string };
  name: string;
  price: number;
  sizes: string[];
  colors?: string[];
  availability: "available" | "order" | "waiting";
};

type VerifiedItem = {
  dressId: string;
  name: string;
  size: string;
  color: string;
  canTryOn: boolean;
  price: number;
};

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function badRequest(message: string) {
  return NextResponse.json({ success: false, message }, { status: 400 });
}

export async function POST(request: Request) {
  try {
    const rateLimit = await hitRateLimit(
      RATE_LIMITS.order,
      getClientIp(request),
    );

    if (!rateLimit.allowed) {
      return tooManyRequests(rateLimit.retryAfterSeconds);
    }

    const body: unknown = await request.json();

    if (isHoneypotFilled(body)) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const result = createOrderSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Некоректні дані замовлення",
          errors: result.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { customer, items, idempotencyKey } = result.data;
    const { delivery, payment } = getOrderDelivery(customer);

    if (items.some((item) => !isValidObjectId(item.dressId))) {
      return badRequest("Некоректний товар у кошику");
    }

    await connectDB();

    if (idempotencyKey) {
      const existingOrder = await Order.findOne({ idempotencyKey }).lean();

      if (existingOrder) {
        return NextResponse.json({ success: true, order: existingOrder });
      }
    }

    // Беремо сукні з бази: ціна, назва, розміри й наявність — тільки звідси.
    const uniqueIds = [...new Set(items.map((item) => item.dressId))];

    const dresses = await DressModel.find({ _id: { $in: uniqueIds } })
      .select("name price sizes colors availability")
      .lean<DressForOrder[]>();

    const dressesById = new Map(
      dresses.map((dress) => [dress._id.toString(), dress]),
    );

    const verifiedItems: VerifiedItem[] = [];

    for (const item of items) {
      const dress = dressesById.get(item.dressId);

      if (!dress) {
        return badRequest("Одна із суконь більше недоступна. Оновіть кошик.");
      }

      if (dress.availability === "waiting") {
        return badRequest(
          `Сукня «${dress.name}» поки очікується і недоступна для замовлення`,
        );
      }

      if (!dress.sizes.includes(item.size)) {
        return badRequest(
          `Розмір ${item.size} недоступний для сукні «${dress.name}»`,
        );
      }

      const colors = dress.colors ?? [];
      const color = getItemColor(colors, item.color);
      const colorLabel = getOptionLabel(dressColors, color);

      if (!isColorAvailable(colors, color)) {
        return badRequest(
          color
            ? `Колір «${colorLabel}» недоступний для сукні «${dress.name}»`
            : `Оберіть колір сукні «${dress.name}»`,
        );
      }

      verifiedItems.push({
        dressId: item.dressId,
        name: dress.name,
        size: item.size,
        color: colorLabel,
        canTryOn: canTryOn(color),
        price: dress.price,
      });
    }

    const total = verifiedItems.reduce((sum, item) => sum + item.price, 0);

    let order;

    try {
      order = await Order.create({
        customer,
        items: verifiedItems,
        delivery,
        payment,
        total,
        status: "new",
        idempotencyKey,
      });
    } catch (error) {
      if (idempotencyKey && isDuplicateKeyError(error)) {
        const existingOrder = await Order.findOne({ idempotencyKey }).lean();

        return NextResponse.json({ success: true, order: existingOrder });
      }

      throw error;
    }

    const isBranch = delivery.method === "branch";

    const itemsText = verifiedItems
      .map(
        (item) =>
          `👗 ${item.name}
📏 Розмір: ${item.size}
🎨 Колір: ${item.color || "уточнити"}
💰 ${item.price} ₴${isBranch ? `\n🪞 Примірка на пошті: ${item.canTryOn ? "так" : "ні"}` : ""}`,
      )
      .join("\n\n");

    const message = `
🛒 Нове замовлення на ПОКУПКУ
👤 Клієнт:
${customer.name}
📞 Телефон:
${customer.phone}
📧 Email:
${customer.email}
${itemsText}
💰 Разом:
${total} ₴
🚚 Доставка:
${formatDelivery(delivery)}
💳 Оплата:
${formatPayment(payment)}
💬 Коментар:
${customer.comment || "-"}
🆕 Статус:
Нове замовлення
`;
    after(() => sendTelegram(message));

    return NextResponse.json(
      {
        success: true,
        order,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("ORDER ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Помилка створення замовлення",
      },
      {
        status: 500,
      },
    );
  }
}
