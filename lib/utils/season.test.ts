import { describe, it, expect } from "vitest";
import {
  getSecondsToNewYear,
  getTimeLeftParts,
  isNewYearSeason,
  newYearThemeScript,
} from "./season";

describe("isNewYearSeason", () => {
  it.each([
    ["4 грудня, 23:59:59", new Date(2026, 11, 4, 23, 59, 59), false],
    ["5 грудня, 00:00", new Date(2026, 11, 5), true],
    ["31 грудня", new Date(2026, 11, 31, 23, 59, 59), true],
    ["6 січня, 23:59:59", new Date(2027, 0, 6, 23, 59, 59), true],
    ["7 січня, 00:00", new Date(2027, 0, 7), false],
    ["5 грудня іншого року", new Date(2031, 11, 5), true],
  ])("%s", (_, date, expected) => {
    expect(isNewYearSeason(date)).toBe(expected);
  });
});

describe("newYearThemeScript", () => {
  it("вмикає тему в ті самі дні, що й isNewYearSeason", () => {
    for (let day = 1; day <= 366; day += 1) {
      const date = new Date(2028, 0, day, 12);
      const document = { documentElement: { dataset: { theme: "" } } };

      class FakeDate {
        getMonth = () => date.getMonth();
        getDate = () => date.getDate();
      }

      new Function("document", "Date", newYearThemeScript)(document, FakeDate);

      expect(document.documentElement.dataset.theme === "newyear").toBe(
        isNewYearSeason(date),
      );
    }
  });
});

describe("відлік до Нового року", () => {
  it("показує дні, години, хвилини та секунди", () => {
    const now = new Date(2026, 11, 24, 13, 47, 15);

    expect(getTimeLeftParts(getSecondsToNewYear(now))).toEqual([
      "7 днів",
      "10 годин",
      "12 хвилин",
      "45 секунд",
    ]);
  });

  it("ховає нульові дні, але залишає нулі всередині", () => {
    expect(getTimeLeftParts(2 * 60 * 60 + 1)).toEqual([
      "2 години",
      "0 хвилин",
      "1 секунда",
    ]);
  });

  it("доходить до нуля опівночі", () => {
    expect(getSecondsToNewYear(new Date(2026, 11, 31, 23, 59, 59))).toBe(1);
    expect(getSecondsToNewYear(new Date(2027, 0, 1))).toBe(0);
  });
});
