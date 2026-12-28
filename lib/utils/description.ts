import { dressFabrics } from "@/data/options";
import { formatLabels } from "@/lib/utils/dress";
import type { Dress, SizeChartRow } from "@/types/dress";

const META_DESCRIPTION_LIMIT = 160;

const SIZE_CHART_TITLES =
  /^[ \t]*(?:таблиця[ \t]*\(заміри\)|розмірна сітка)[ \t]*$/gim;

// Чотири рядки поспіль: «36 (S)», «груди 84-88», «талія 64-68», «стегна 88-92»
const SIZE_CHART_ROW =
  /^[ \t]*(\S[^\n]*?)[ \t]*\n[ \t]*груди[ \t:]*(\d[\d \t–-]*)\n[ \t]*талія[ \t:]*(\d[\d \t–-]*)\n[ \t]*стегна[ \t:]*(\d[\d \t–-]*)$/gim;

export function parseDescription(description = ""): {
  text: string;
  sizeChart: SizeChartRow[];
} {
  const source = description.replace(/\r\n/g, "\n");

  const sizeChart = [...source.matchAll(SIZE_CHART_ROW)].map(
    ([, size, bust, waist, hips]) => ({
      size,
      bust: bust.trim(),
      waist: waist.trim(),
      hips: hips.trim(),
    }),
  );

  const text =
    sizeChart.length > 0
      ? source.replace(SIZE_CHART_ROW, "").replace(SIZE_CHART_TITLES, "")
      : source;

  return {
    text: text.replace(/\n\s*\n/g, "\n\n").trim(),
    sizeChart,
  };
}

function truncate(text: string, limit: number): string {
  if (text.length <= limit) {
    return text;
  }

  const cut = text.slice(0, limit);

  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s.,:;–—-]+$/, "")}…`;
}

export function createMetaDescription(
  dress: Pick<Dress, "name" | "description" | "price" | "fabric" | "sizes">,
): string {
  const facts = [
    dress.name,
    `Матеріал: ${formatLabels(dressFabrics, dress.fabric).toLowerCase()}`,
    `Розміри: ${dress.sizes.join(", ")}`,
    `Ціна ${dress.price.toLocaleString("uk-UA")} грн`,
  ].join(". ");

  const { text } = parseDescription(dress.description);

  return truncate(
    `${facts}. ${text}`.replace(/\s+/g, " ").trim(),
    META_DESCRIPTION_LIMIT,
  );
}
