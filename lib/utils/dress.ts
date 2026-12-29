import { dressCategories } from "@/data/options";
import type { DressCategory } from "@/types/dress";

type DressOption = {
  readonly value: string;
  readonly label: string;
};

export function isDressCategory(value: string): value is DressCategory {
  return dressCategories.some((category) => category.value === value);
}

export function getOptionLabel(
  options: readonly DressOption[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function formatLabels(
  options: readonly DressOption[],
  values: readonly string[],
): string {
  return values.map((value) => getOptionLabel(options, value)).join(", ");
}

const normalizeText = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/['`ʼ’]/g, "");

// Без закінчення «мереживо» знаходиться і за словом «мереживна», «чорний» — за «чорна»
const getStem = (word: string) => word.replace(/(?:[иі]й|[аеиіоуюяєї])$/, "");

export function findOptionValues(
  options: readonly DressOption[],
  query: string,
): string[] {
  const search = normalizeText(query);

  if (!search) {
    return [];
  }

  return options
    .filter((option) => {
      const label = normalizeText(option.label);

      return label.includes(search) || search.startsWith(getStem(label));
    })
    .map((option) => option.value);
}
