import { connectDB } from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import { appointmentSchema } from "@/lib/validation/appointment";
import {
  RATE_LIMITS,
  getClientIp,
  hitRateLimit,
  tooManyRequests,
} from "@/lib/rateLimit";
import { isHoneypotFilled } from "@/lib/honeypot";

export async function POST(req: Request) {
  try {
    const rateLimit = await hitRateLimit(
      RATE_LIMITS.appointment,
      getClientIp(req),
    );

    if (!rateLimit.allowed) {
      return tooManyRequests(rateLimit.retryAfterSeconds);
    }

    const body: unknown = await req.json();

    if (isHoneypotFilled(body)) {
      return Response.json({ success: true });
    }

    const result = appointmentSchema.safeParse(body);

    if (!result.success) {
      return Response.json(
        {
          success: false,
          errors: result.error.flatten(),
        },
        { status: 400 },
      );
    }

    const data = {
      ...result.data,
      dressName: result.data.dressName?.trim() || "Без конкретної сукні",
    };

    await connectDB();

    await Appointment.create({
      ...data,
      status: "new",
    });
    const message = `
🔔 Нова заявка на ПРИМІРКУ
👗 Сукня:
${data.dressName}
📏 Розмір:
${data.sizes && data.sizes.length > 0 ? data.sizes.join(", ") : "не вказано"}
👤 Ім'я:
${data.name}
📞 Телефон:
${data.phone}
📅 Дата:
${data.date || "-"}
⏰ Час:
${data.time || "-"}
💬 Повідомлення:
${data.message || "-"}
`;
    await fetch(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: message,
        }),
      },
    );

    return Response.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        success: false,
      },
      {
        status: 500,
      },
    );
  }
}
