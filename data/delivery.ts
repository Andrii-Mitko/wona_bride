// Тарифи Нової пошти по Україні для посилки до 2 кг, ₴
export const novaPoshtaPrices = {
  branch: 90,
  locker: 100,
  courier: 150,
};

export const DELIVERY_TIME = "1–3 дні";

// Без неї не відправляємо з післяплатою, ₴
export const MIN_PREPAYMENT = 300;

export const COD_FEE_PERCENT = 2;
export const COD_FEE_FIXED = 20;

export const deliveryMethods = [
  {
    value: "pickup",
    label: "Самовивіз із салону",
    note: "м. Бар, вул. Соборна, 23. Вт–Сб 09:00–17:00, Нд 09:00–14:00",
  },
  {
    value: "branch",
    label: "Відділення Нової пошти",
    note: `Від ${novaPoshtaPrices.branch} ₴, у дорозі ${DELIVERY_TIME}`,
  },
  {
    value: "locker",
    label: "Поштомат Нової пошти",
    note: `Від ${novaPoshtaPrices.locker} ₴, у дорозі ${DELIVERY_TIME}. Пакунок до 60×40×30 см`,
  },
  {
    value: "courier",
    label: "Кур’єр Нової пошти за адресою",
    note: `Від ${novaPoshtaPrices.courier} ₴, у дорозі ${DELIVERY_TIME}`,
  },
] as const;

export const addressLabels = {
  branch: "Номер або адреса відділення",
  locker: "Номер або адреса поштомата",
  courier: "Вулиця, будинок, квартира",
};

// \u00a0 — нерозривний пробіл, щоб ₴ не переносився окремо від суми.
export const paymentMethods = [
  {
    value: "cod",
    label: `Післяплата з передоплатою від ${MIN_PREPAYMENT}\u00a0₴`,
    note: `Решту платите під час отримання, плюс комісія Нової пошти ${COD_FEE_PERCENT}%\u00a0+\u00a0${COD_FEE_FIXED}\u00a0₴`,
  },
  {
    value: "prepaid",
    label: "Повна передоплата",
    note: "Під час отримання платите лише за доставку",
  },
] as const;

export const salonPayment = {
  value: "salon",
  label: "Оплата в салоні",
} as const;
