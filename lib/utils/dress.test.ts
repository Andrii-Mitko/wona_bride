import { describe, it, expect } from "vitest";
import {
  dressCategories,
  dressColors,
  dressFabrics,
  dressStyles,
} from "@/data/options";
import { findOptionValues, formatLabels, isDressCategory } from "./dress";

describe("formatLabels", () => {
  it("показує українські назви замість кодів", () => {
    expect(formatLabels(dressStyles, ["modern", "aline"])).toBe(
      "Сучасний, А-силует",
    );
    expect(formatLabels(dressFabrics, ["silk"])).toBe("Шовк");
  });

  it("показує невідомий код як є, а не порожнє місце", () => {
    expect(formatLabels(dressFabrics, ["unknown"])).toBe("unknown");
  });
});

describe("findOptionValues", () => {
  it("знаходить тканину за українською назвою", () => {
    expect(findOptionValues(dressFabrics, "шовк")).toEqual(["silk"]);
    expect(findOptionValues(dressFabrics, " ШОВ ")).toEqual(["silk"]);
  });

  it("знаходить тканину за прикметником", () => {
    expect(findOptionValues(dressFabrics, "шовкова сукня")).toEqual(["silk"]);
    expect(findOptionValues(dressFabrics, "мереживна")).toEqual(["lace"]);
  });

  it("знаходить категорію у множині", () => {
    expect(findOptionValues(dressCategories, "вечірні сукні")).toEqual([
      "evening",
    ]);
  });

  it("знаходить колір у будь-якій формі", () => {
    expect(findOptionValues(dressColors, "чорна сукня")).toEqual(["black"]);
    expect(findOptionValues(dressColors, "шоколадна")).toEqual(["chocolate"]);
    expect(findOptionValues(dressColors, "бордо")).toEqual(["burgundy"]);
  });

  it("не залежить від виду апострофа", () => {
    expect(findOptionValues(dressFabrics, "пір'я")).toEqual(["feathers"]);
  });

  it("нічого не повертає для артикула та порожнього запиту", () => {
    expect(findOptionValues(dressFabrics, "3742")).toEqual([]);
    expect(findOptionValues(dressFabrics, "  ")).toEqual([]);
  });
});

describe("isDressCategory", () => {
  it("розпізнає лише наявні категорії", () => {
    expect(isDressCategory("evening")).toBe(true);
    expect(isDressCategory("shoes")).toBe(false);
  });
});
