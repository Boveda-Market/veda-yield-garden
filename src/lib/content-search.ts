import type { Lang } from "@/lib/i18n";

export type SearchableContent = {
  title: string;
  titleEn: string;
  desc?: string;
  descEn?: string;
  category?: string;
  categoryEn?: string;
};

/** Case- and accent-insensitive matching; every typed word must be present. */
export function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase().trim();
}

export function searchContent<T extends SearchableContent>(items: readonly T[], query: string, lang: Lang): T[] {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [...items];
  return items.filter((item) => {
    const text = normalizeSearch([
      lang === "en" ? item.titleEn : item.title,
      lang === "en" ? item.descEn : item.desc,
      lang === "en" ? item.categoryEn : item.category,
    ].filter((part): part is string => Boolean(part)).join(" "));
    return terms.every((term) => text.includes(term));
  });
}
