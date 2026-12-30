import RevealOnScroll from "@/components/RevealOnScroll/RevealOnScroll";
import React from "react";
import {
  DELIVERY_TIME,
  MIN_PREPAYMENT,
  novaPoshtaPrices,
} from "@/data/delivery";
import css from "./Faq.module.css";

const faqItems = [
  {
    question: "Як вибрати розмір сукні?",
    answer:
      "Ми допоможемо підібрати правильний розмір за вашими параметрами. Якщо виникнуть питання — зв'яжіться з нами, і консультант підкаже найкращий варіант.",
  },

  {
    question: "Чи можна приміряти сукню перед покупкою?",
    answer:
      "Так. У нашому салоні в Барі можна приміряти будь-яку сукню, для цього запишіться на примірку. Якщо замовляєте доставку у відділення Нової пошти, там можна приміряти всі сукні, крім білих. Не підійшла сукня — повернемо передоплату за вирахуванням вартості доставки.",
  },

  {
    question: "Як оформити замовлення?",
    answer:
      "Оберіть сукню в каталозі, додайте її до кошика та заповніть форму замовлення. Після цього ми зв'яжемося з вами для підтвердження деталей.",
  },

  {
    question: "Які способи оплати доступні?",
    answer: `Для доставки Новою поштою є два способи. Перший — повна передоплата. Другий — післяплата: ви вносите передоплату від ${MIN_PREPAYMENT} ₴, а решту сплачуєте під час отримання. Реквізити надішле менеджер після підтвердження замовлення. Якщо забираєте сукню самі, оплата в салоні.`,
  },

  {
    question: "Чи можна забронювати сукню?",
    answer:
      "Так, можливість бронювання залежить від конкретної моделі. Деталі можна уточнити у консультанта.",
  },

  {
    question: "Чи є доставка?",
    answer: `Так, відправляємо Новою поштою по всій Україні: у відділення від ${novaPoshtaPrices.branch} ₴, у поштомат від ${novaPoshtaPrices.locker} ₴ або кур’єром за адресою від ${novaPoshtaPrices.courier} ₴. У дорозі ${DELIVERY_TIME}. Також сукню можна забрати в салоні: м. Бар, вул. Соборна, 23.`,
  },

  {
    question: "Чи можна змінити або підкоригувати сукню?",
    answer:
      "Можливість змін залежить від моделі сукні. Ми обговоримо всі деталі перед покупкою.",
  },
];

export default function Faq() {
  return (
    <section className={css["faq-section"]} id="faq">
      <RevealOnScroll>
        <hr className="section-divider" style={{ margin: "0 auto 16px" }} />
        <div className={css["faq-container"]}>
          <h2 className={css["section-faq__title"]}>
            Відповіді на часті питання
          </h2>

          <ul className={css["faq__list"]}>
            {faqItems.map((item) => (
              <li key={item.question} className={css["faq__list-item"]}>
                <details className={css["faq__item"]}>
                  <summary className={css["faq__question"]}>
                    <span className={css["faq-text"]}>{item.question}</span>

                    <span className={css["faq__icons"]}>
                      <svg
                        className={css["faq-icon-down"]}
                        width="24"
                        height="24"
                      >
                        <use href="/icons/icons.svg#icon-chevron-down" />
                      </svg>
                    </span>
                  </summary>

                  <p className={css["faq__answer"]}>{item.answer}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </RevealOnScroll>
    </section>
  );
}
