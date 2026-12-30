import { DELIVERY_TIME, novaPoshtaPrices } from "@/data/delivery";
import css from "./ProductTrust.module.css";

export default function ProductTrust() {
  return (
    <div className={css.wrapper}>
      <div className={css.item}>
        <span>🚚</span>
        <div>
          <strong>Доставка</strong>
          <p>
            Новою поштою по Україні: від {novaPoshtaPrices.branch} ₴,{" "}
            {DELIVERY_TIME}. Або самовивіз із салону в Барі
          </p>
        </div>
      </div>

      <div className={css.item}>
        <span>↩️</span>
        <div>
          <strong>Обмін та повернення</strong>
          <p>Допоможемо вирішити питання</p>
        </div>
      </div>

      <div className={css.item}>
        <span>💳</span>
        <div>
          <strong>Оплата</strong>
          <p>Післяплата, повна або часткова передоплата</p>
        </div>
      </div>

      <div className={css.item}>
        <span>📞</span>
        <div>
          <strong>Потрібна консультація?</strong>
          <p>Напишіть нам</p>
        </div>
      </div>
    </div>
  );
}
