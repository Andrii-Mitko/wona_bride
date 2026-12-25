import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { sendTelegram } from "./telegram";

describe("sendTelegram", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const configure = () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "test-token");
    vi.stubEnv("TELEGRAM_CHAT_ID", "123");
    vi.spyOn(console, "error").mockImplementation(() => {});
  };

  it("повертає true, коли Telegram прийняв повідомлення", async () => {
    configure();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("{}", { status: 200 })),
    );

    await expect(sendTelegram("Нове замовлення")).resolves.toBe(true);
  });

  it("не кидає помилку, коли Telegram відповів помилкою", async () => {
    configure();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("Bad Request", { status: 400 })),
    );

    await expect(sendTelegram("Нове замовлення")).resolves.toBe(false);
  });

  it("не кидає помилку, коли мережа недоступна", async () => {
    configure();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("network down")),
    );

    await expect(sendTelegram("Нове замовлення")).resolves.toBe(false);
  });

  it("нічого не надсилає без налаштувань", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "");
    vi.stubEnv("TELEGRAM_CHAT_ID", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(sendTelegram("Нове замовлення")).resolves.toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("обрізає повідомлення до ліміту Telegram", async () => {
    configure();
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await sendTelegram("a".repeat(5000));

    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string) as {
      text: string;
    };
    expect(body.text).toHaveLength(4096);
  });
});
