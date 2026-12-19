import { describe, it, expect } from "vitest";
import { escapeRegex } from "./regex";

describe("escapeRegex", () => {
  it("не змінює звичайний текст", () => {
    expect(escapeRegex("сукня 3742")).toBe("сукня 3742");
  });

  it("екранує спецсимволи регулярних виразів", () => {
    expect(escapeRegex("(a+)*?")).toBe("\\(a\\+\\)\\*\\?");
  });

  it("дає рядок, з якого завжди можна створити RegExp", () => {
    const inputs = ["(", "[", "((", "\\", "*", "+", "?", "{2}", "a|b", "^$."];

    inputs.forEach((input) => {
      const regex = new RegExp(escapeRegex(input), "i");

      expect(regex.test(`текст ${input} текст`)).toBe(true);
    });
  });
});
