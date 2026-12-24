import type { BaseSyntheticEvent } from "react";

export const HONEYPOT_FIELD = "website";

export function isHoneypotFilled(body: unknown): boolean {
  if (typeof body !== "object" || body === null) {
    return false;
  }

  const value = (body as Record<string, unknown>)[HONEYPOT_FIELD];

  return typeof value === "string" && value.trim() !== "";
}

export function getHoneypotValue(event?: BaseSyntheticEvent): string {
  const form: unknown = event?.target;

  if (
    typeof HTMLFormElement === "undefined" ||
    !(form instanceof HTMLFormElement)
  ) {
    return "";
  }

  const value = new FormData(form).get(HONEYPOT_FIELD);

  return typeof value === "string" ? value : "";
}
