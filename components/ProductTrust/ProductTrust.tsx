import {
  DELIVERY_TIME,
  MIN_PREPAYMENT,
  novaPoshtaPrices,
} from "@/data/delivery";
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
        <span>👗</span>
        <div>
          <strong>Примірка</strong>
          <p>
            У салоні приміряєте будь-яку сукню, у відділенні Нової пошти всі,
            крім білих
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
          <p>
            Повна передоплата або післяплата з передоплатою від {MIN_PREPAYMENT}{" "}
            ₴
          </p>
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
