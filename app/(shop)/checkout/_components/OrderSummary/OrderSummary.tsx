import { MIN_PREPAYMENT, novaPoshtaPrices } from "@/data/delivery";
import { getCodFee, getDueOnDelivery } from "@/lib/utils/order";
import type { OrderFormData } from "@/lib/validation/order";
import css from "./OrderSummary.module.css";

type Props = {
  total: number;
  delivery?: OrderFormData["delivery"] | null;
  payment?: OrderFormData["payment"];
};

type Row = {
  label: string;
  value: string;
};

const formatPrice = (price: number) => `${price.toLocaleString("uk-UA")} ₴`;

function getRows({ total, delivery, payment }: Props): {
  costs: Row[];
  payments: Row[];
} {
  const costs = [{ label: "Сума замовлення", value: formatPrice(total) }];

  if (!delivery) {
    return { costs, payments: [] };
  }

  if (delivery === "pickup") {
    return {
      costs,
      payments: [{ label: "Оплата в салоні", value: formatPrice(total) }],
    };
  }

  const deliveryPrice = novaPoshtaPrices[delivery];

  costs.push({
    label: "Доставка",
    value: `від ${formatPrice(deliveryPrice)}`,
  });

  if (payment === "prepaid") {
    return {
      costs,
      payments: [
        { label: "Передоплата", value: formatPrice(total) },
        {
          label: "Під час отримання",
          value: `від ${formatPrice(deliveryPrice)}`,
        },
      ],
    };
  }

  if (payment === "cod") {
    costs.push({
      label: "Комісія за післяплату",
      value: `до ${formatPrice(getCodFee(total - MIN_PREPAYMENT))}`,
    });

    return {
      costs,
      payments: [
        { label: "Передоплата", value: `від ${formatPrice(MIN_PREPAYMENT)}` },
        {
          label: "Під час отримання",
          value: `≈ ${formatPrice(getDueOnDelivery(total, deliveryPrice))}`,
        },
      ],
    };
  }

  return { costs, payments: [] };
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <dl className={css.rows}>
      {rows.map((row) => (
        <div key={row.label} className={css.row}>
          <dt>{row.label}</dt>
          <dd className={css.value}>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function OrderSummary(props: Props) {
  const { costs, payments } = getRows(props);

  return (
    <div className={css.wrapper}>
      <Rows rows={costs} />

      {payments.length > 0 && (
        <div className={css.payments}>
          <Rows rows={payments} />
        </div>
      )}
    </div>
  );
}
