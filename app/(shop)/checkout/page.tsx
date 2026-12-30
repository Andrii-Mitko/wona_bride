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
import RadioGroup from "@/components/RadioGroup/RadioGroup";
import {
  addressLabels,
  deliveryMethods,
  paymentMethods,
} from "@/data/delivery";
import OrderSummary from "@/app/(shop)/checkout/_components/OrderSummary/OrderSummary";
import TryOnNote from "@/app/(shop)/checkout/_components/TryOnNote/TryOnNote";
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
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
  });

  const [phone, delivery, payment] = useWatch({
    control,
    name: ["phone", "delivery", "payment"],
  });

  const [idempotencyKey] = useState<string | undefined>(() =>
    crypto.randomUUID?.(),
  );

  const onSubmit = async (data: OrderFormData, event?: BaseSyntheticEvent) => {
    const order = {
      customer: data,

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

          <RadioGroup
            title="Доставка"
            options={deliveryMethods}
            registration={register("delivery", {
              onChange: () => resetField("address", { defaultValue: "" }),
            })}
            error={errors.delivery?.message}
          />

          {delivery && delivery !== "pickup" && (
            <>
              <input
                type="text"
                placeholder="Місто або село"
                aria-label="Місто або село"
                autoComplete="address-level2"
                {...register("city")}
              />

              {errors.city && (
                <p className={css.error}>{errors.city.message}</p>
              )}

              <input
                type="text"
                placeholder={addressLabels[delivery]}
                aria-label={addressLabels[delivery]}
                {...register("address")}
              />

              {errors.address && (
                <p className={css.error}>{errors.address.message}</p>
              )}

              <p className={css.note}>
                Відправляємо в день підтвердження замовлення або наступного дня.
              </p>

              <TryOnNote items={items} isBranch={delivery === "branch"} />

              <RadioGroup
                title="Оплата"
                options={paymentMethods}
                registration={register("payment")}
                error={errors.payment?.message}
              />

              <p className={css.note}>
                Реквізити для передоплати надішле менеджер після підтвердження
                замовлення.
              </p>
            </>
          )}

          <textarea
            placeholder="Коментар до замовлення"
            {...register("comment")}
          />

          <OrderSummary total={total} delivery={delivery} payment={payment} />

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
