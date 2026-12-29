import { z } from "zod";

/**
 * Приводить український номер до вигляду +380XXXXXXXXX.
 * Якщо номер не розпізнано, повертає його без пробілів, дужок і дефісів.
 */
export function normalizePhone(value: string): string {
  // Літери залишаємо, щоб номер із ними не пройшов перевірку.
  const compact = value.replace(/[^\p{L}\d+]/gu, "");

  // 096…, 8096…, 38096…, +38096…, +380096…
  return compact.replace(/^(?:\+?380?|8)?0(?=[3-9]\d{8}$)/, "+380");
}

export const phoneSchema = z
  .string()
  .overwrite(normalizePhone)
  .regex(
    /^\+380[3-9]\d{8}$/,
    "Введіть український номер, наприклад 096 123 45 67",
  );
