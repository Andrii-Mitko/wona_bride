import {
  COD_FEE_FIXED,
  COD_FEE_PERCENT,
  deliveryMethods,
  paymentMethods,
  salonPayment,
} from "@/data/delivery";
import { getOptionLabel } from "@/lib/utils/dress";
import type { OrderFormData } from "@/lib/validation/order";

type Delivery = {
  method?: string;
  city?: string;
  address?: string;
};

/** Для самовивозу адреса й спосіб оплати не потрібні: платять у салоні. */
export function getOrderDelivery({
  delivery: method,
  city,
  address,
  payment,
}: OrderFormData) {
  if (method === "pickup") {
    return { delivery: { method }, payment: salonPayment.value };
  }

  return { delivery: { method, city, address }, payment };
}

export function formatDelivery({ method, city, address }: Delivery): string {
  if (!method) {
    return "-";
  }

  const label = getOptionLabel(deliveryMethods, method);
  const place = [city, address].filter(Boolean).join(", ");

  return place ? `${label}: ${place}` : label;
}

export function formatPayment(payment?: string | null): string {
  return payment
    ? getOptionLabel([...paymentMethods, salonPayment], payment)
    : "-";
}

export function getCodFee(total: number): number {
  return Math.ceil((total * COD_FEE_PERCENT) / 100 + COD_FEE_FIXED);
}
