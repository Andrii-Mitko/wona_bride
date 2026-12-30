type PersistedStore = {
  persist: {
    getOptions: () => { name?: string };
    rehydrate: () => Promise<void> | void;
  };
};

/** Оновлює дані після змін в іншій вкладці та після кнопки «Назад», коли браузер показує стару копію сторінки. */
export function syncWithStorage({ persist }: PersistedStore): void {
  if (typeof window === "undefined") {
    return;
  }

  window.addEventListener("storage", (event) => {
    if (event.key === persist.getOptions().name) {
      void persist.rehydrate();
    }
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      void persist.rehydrate();
    }
  });
}
