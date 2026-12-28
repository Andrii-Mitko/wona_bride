import { describe, it, expect } from "vitest";
import { createMetaDescription, parseDescription } from "./description";

const sizeChartText = `Таблиця(заміри)
Розмірна сітка

36 (S) 
груди 84-88 
талія 64-68
стегна 88-92

38 (M) 
груди 86-92
талія 66-72
стегна 90-94`;

const sizeChart = [
  { size: "36 (S)", bust: "84-88", waist: "64-68", hips: "88-92" },
  { size: "38 (M)", bust: "86-92", waist: "66-72", hips: "90-94" },
];

describe("parseDescription", () => {
  it("перетворює розмірну сітку на рядки таблиці", () => {
    expect(parseDescription(sizeChartText)).toEqual({ text: "", sizeChart });
  });

  it("залишає текст до і після сітки", () => {
    const description = `Бретелі регулюються\n\n${sizeChartText}\n\n\nТканина шкіра`;

    expect(parseDescription(description)).toEqual({
      text: "Бретелі регулюються\n\nТканина шкіра",
      sizeChart,
    });
  });

  it("працює з переносами рядків Windows", () => {
    expect(
      parseDescription(sizeChartText.replaceAll("\n", "\r\n")).sizeChart,
    ).toEqual(sizeChart);
  });

  it("не чіпає опис без сітки", () => {
    const text = "Драпірування в зоні талії та стегон\nКорсетна основа";

    expect(parseDescription(text)).toEqual({ text, sizeChart: [] });
    expect(parseDescription(undefined)).toEqual({ text: "", sizeChart: [] });
  });
});

describe("createMetaDescription", () => {
  const dress = {
    name: "Сукня 3742 ART",
    price: 900,
    fabric: ["silk"],
    sizes: ["36", "38"],
  };

  it("складає опис з характеристик без розмірної сітки", () => {
    expect(
      createMetaDescription({ ...dress, description: sizeChartText }),
    ).toBe("Сукня 3742 ART. Матеріал: шовк. Розміри: 36, 38. Ціна 900 грн.");
  });

  it("обрізає довгий опис до 160 символів на межі слова", () => {
    const result = createMetaDescription({
      ...dress,
      description: "Елегантна сукня ".repeat(20),
    });

    expect(result.length).toBeLessThanOrEqual(160);
    expect(result).toMatch(/(Елегантна|сукня)…$/);
  });
});
