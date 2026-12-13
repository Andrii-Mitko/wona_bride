import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import DressModel from "@/models/DressModel";

const cartRequestSchema = z.object({
  ids: z.array(z.string()).min(1).max(20),
});

// Повертає актуальні дані суконь із кошика: ціну, розміри, наявність.
export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    const result = cartRequestSchema.safeParse(body);

    if (!result.success || !result.data.ids.every(isValidObjectId)) {
      return NextResponse.json(
        { message: "Некоректні дані кошика" },
        { status: 400 },
      );
    }

    await connectDB();

    const dresses = await DressModel.find({
      _id: { $in: result.data.ids },
    }).lean();

    return NextResponse.json(dresses);
  } catch (error) {
    console.error("CART SYNC ERROR:", error);

    return NextResponse.json(
      { message: "Не вдалося оновити кошик" },
      { status: 500 },
    );
  }
}
