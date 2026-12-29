"use client";

import { useState, type BaseSyntheticEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useCartStore } from "@/store/cartStore";
import { orderSchema, type OrderFormData } from "@/lib/validation/order";
import { useRouter } from "next/navigation";
import { useSyncCart } from "@/hooks/useSyncCart";
import HoneypotField from "@/components/HoneypotField/HoneypotField";
import PhoneHint from "@/components/PhoneHint/PhoneHint";
import { getHoneypotValue } from "@/lib/honeypot";
import css from "./checkout.module.css";

export default function CheckoutPage() {
  const router = useRouter();

  const items = useCartStore((state) => state.items);

  const { isSyncing } = useSyncCart();

  const total = items.reduce((sum, item) => sum + item.dress.price, 0);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
  });

  const phone = useWatch({ control, name: "phone" });

  const [idempotencyKey] = useState<string | undefined>(() =>
    crypto.randomUUID?.(),
  );

  const onSubmit = async (data: OrderFormData, event?: BaseSyntheticEvent) => {
    const order = {
      customer: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        comment: data.comment,
      },

      items: items.map((item) => ({
        dressId: item.dress._id,
        name: item.dress.name,
        size: item.selectedSize,
        color: item.selectedColor,
        price: item.dress.price,
      })),

      total,

      idempotencyKey,

      website: getHoneypotValue(event),
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(order),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => ({}))) as {
          message?: string;
        };

        alert(
          result.message ?? "Не вдалося оформити замовлення. Спробуйте ще раз.",
        );
        return;
      }

      useCartStore.getState().clearCart();

      router.push("/success");
    } catch {
      alert(
        "Немає зв’язку із сервером. Перевірте інтернет і спробуйте ще раз.",
      );
    }
  };

  return (
    <section className={css.section}>
      <div className={css.container}>
        <h1 className={css.title}>Оформлення замовлення</h1>

        <form className={css.form} onSubmit={handleSubmit(onSubmit)}>
          <HoneypotField />
          <input type="text" placeholder="Ваше ім'я" {...register("name")} />

          {errors.name && <p className={css.error}>{errors.name.message}</p>}

          <div>
            <input type="tel" placeholder="Телефон" {...register("phone")} />
            <PhoneHint phone={phone} error={errors.phone?.message} />
          </div>

          <input type="email" placeholder="Email" {...register("email")} />

          {errors.email && <p className={css.error}>{errors.email.message}</p>}

          <textarea
            placeholder="Коментар до замовлення"
            {...register("comment")}
          />

          <div className={css.summary}>
            Сума замовлення:
            <strong> {total.toLocaleString("uk-UA")} ₴</strong>
          </div>

          <button
            type="submit"
            disabled={isSyncing || isSubmitting || items.length === 0}
          >
            {isSyncing
              ? "Перевіряємо кошик..."
              : isSubmitting
                ? "Відправляємо..."
                : "Підтвердити замовлення"}
          </button>
        </form>
      </div>
    </section>
  );
}
