import {
  COD_FEE_FIXED,
  COD_FEE_PERCENT,
  MIN_PREPAYMENT,
  deliveryMethods,
  paymentMethods,
  salonPayment,
} from "@/data/delivery";
import { getOptionLabel } from "@/lib/utils/dress";
import type { OrderFormData } from "@/lib/validation/order";

// «partial» лишилося в замовленнях, оформлених до об’єднання з післяплатою.
const paymentLabels = [
  ...paymentMethods,
  salonPayment,
  { value: "partial", label: "Часткова передоплата" },
];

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
  return payment ? getOptionLabel(paymentLabels, payment) : "-";
}

export function getCodFee(amount: number): number {
  return Math.ceil((amount * COD_FEE_PERCENT) / 100 + COD_FEE_FIXED);
}

/** Скільки покупчиня заплатить на пошті: залишок, комісія й доставка. */
export function getDueOnDelivery(total: number, deliveryPrice: number): number {
  const rest = total - MIN_PREPAYMENT;

  return rest + getCodFee(rest) + deliveryPrice;
}

/** Білі сукні на пошті не приміряють, лише в салоні. */
export function canTryOn(color: string): boolean {
  return color !== "white";
}
