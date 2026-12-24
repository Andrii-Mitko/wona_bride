import { describe, it, expect } from "vitest";
import { isHoneypotFilled } from "./honeypot";

describe("isHoneypotFilled", () => {
  it("пропускає звичайну форму без поля-пастки", () => {
    expect(isHoneypotFilled({ name: "Олена" })).toBe(false);
  });

  it("пропускає порожнє поле-пастку", () => {
    expect(isHoneypotFilled({ name: "Олена", website: "" })).toBe(false);
    expect(isHoneypotFilled({ name: "Олена", website: "   " })).toBe(false);
  });

  it("ловить бота, який заповнив поле-пастку", () => {
    expect(isHoneypotFilled({ name: "Bot", website: "http://spam.com" })).toBe(
      true,
    );
  });

  it("не падає на некоректному тілі запиту", () => {
    expect(isHoneypotFilled(null)).toBe(false);
    expect(isHoneypotFilled("text")).toBe(false);
  });
});
