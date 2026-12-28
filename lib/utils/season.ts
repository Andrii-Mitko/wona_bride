const START_DAY = 5; // 5 грудня: оформлення вмикається
const END_DAY = 7; // 7 січня: оформлення вже вимкнене

const DECEMBER = 11;
const JANUARY = 0;

type PluralForms = Record<string, string>;

const TIME_UNITS: { seconds: number; forms: PluralForms }[] = [
  {
    seconds: 24 * 60 * 60,
    forms: { one: "день", few: "дні", many: "днів", other: "днів" },
  },
  {
    seconds: 60 * 60,
    forms: { one: "година", few: "години", many: "годин", other: "годин" },
  },
  {
    seconds: 60,
    forms: {
      one: "хвилина",
      few: "хвилини",
      many: "хвилин",
      other: "хвилин",
    },
  },
  {
    seconds: 1,
    forms: {
      one: "секунда",
      few: "секунди",
      many: "секунд",
      other: "секунд",
    },
  },
];

const pluralRules = new Intl.PluralRules("uk");

export function isNewYearSeason(now: Date): boolean {
  const month = now.getMonth();
  const day = now.getDate();

  return (
    (month === DECEMBER && day >= START_DAY) ||
    (month === JANUARY && day < END_DAY)
  );
}

// Вмикає тему до першого показу сторінки, тому сторінка не «стрибає».
// Дата береться з пристрою відвідувача, передеплой не потрібен
export const newYearThemeScript = `(function () {
  var now = new Date();
  var month = now.getMonth();
  var day = now.getDate();

  if (
    (month === ${DECEMBER} && day >= ${START_DAY}) ||
    (month === ${JANUARY} && day < ${END_DAY})
  ) {
    document.documentElement.dataset.theme = "newyear";
  }
})();`;

export function getSecondsToNewYear(now: Date): number {
  if (now.getMonth() !== DECEMBER) {
    return 0;
  }

  const newYear = new Date(now.getFullYear() + 1, JANUARY, 1);

  return Math.ceil((newYear.getTime() - now.getTime()) / 1000);
}

export function getTimeLeftParts(secondsLeft: number): string[] {
  let rest = secondsLeft;

  const parts = TIME_UNITS.map(({ seconds, forms }) => {
    const value = Math.floor(rest / seconds);

    rest %= seconds;

    return { value, text: `${value} ${forms[pluralRules.select(value)]}` };
  });

  const firstVisible = parts.findIndex((part) => part.value > 0);

  return parts.slice(firstVisible).map((part) => part.text);
}
