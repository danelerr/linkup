import {
  canonicalOpportunityType,
  normalizeText,
  type Opportunity,
  type OpportunityType,
} from "@/lib/catalog-types";
import { daysBetween } from "@/lib/dates";

/**
 * The home search, written as a sentence: "Tengo [edad] años, vivo en
 * [ciudad] y busco [tipo]". An empty blank does not filter.
 */
export type Sentence = {
  edad: number | null;
  ciudad: string;
  tipo: OpportunityType | "";
};

export const sentenceAges = Array.from({ length: 22 }, (_, index) => 14 + index);
export const sentenceCities = [
  "Santa Cruz",
  "La Paz",
  "El Alto",
  "Cochabamba",
  "Sucre",
  "Tarija",
  "Oruro",
  "Potosí",
  "Trinidad",
  "Cobija",
] as const;

export function parseSentence(
  values: Record<string, string | string[] | undefined>,
): Sentence {
  const text = (key: string) =>
    typeof values[key] === "string" ? values[key].trim() : "";
  const age = Number(text("edad"));
  const city = sentenceCities.find(
    (item) => normalizeText(item) === normalizeText(text("ciudad")),
  );
  const type = canonicalOpportunityType(text("tipo"));
  return {
    edad: sentenceAges.includes(age) ? age : null,
    ciudad: city ?? "",
    tipo: type ?? "",
  };
}

export function sentenceHref(sentence: Sentence, page = 1) {
  const params = new URLSearchParams();
  if (sentence.edad !== null) params.set("edad", String(sentence.edad));
  if (sentence.ciudad) params.set("ciudad", sentence.ciudad);
  if (sentence.tipo) params.set("tipo", sentence.tipo);
  if (page > 1) params.set("pagina", String(page));
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

export type SentenceItem = Pick<
  Opportunity,
  | "slug"
  | "title"
  | "type"
  | "modality"
  | "location"
  | "closesAt"
  | "ageMin"
  | "ageMax"
  | "compensationType"
  | "isDemo"
> & { organization: string };

export const deadlineGroups = [
  { key: "week", title: "Cierran esta semana" },
  { key: "weeks", title: "Cierran en las próximas semanas" },
  { key: "later", title: "Hay más tiempo" },
  { key: "open", title: "Sin fecha de cierre" },
] as const;
export type DeadlineGroup = (typeof deadlineGroups)[number]["key"];

export function deadlineGroup(
  closesAt: string | undefined,
  today: string,
): DeadlineGroup {
  if (!closesAt) return "open";
  const days = daysBetween(today, closesAt);
  if (days <= 7) return "week";
  if (days <= 31) return "weeks";
  return "later";
}

/** "en Santa Cruz", "en línea" or nothing when the place is unknown. */
export function placeText(item: Pick<SentenceItem, "modality" | "location">) {
  if (item.modality === "Remoto") return "en línea";
  return item.location ? `en ${item.location}` : "";
}

/** "De 16 a 24 años", "Desde los 18 años" or nothing without a limit. */
export function ageText(item: Pick<SentenceItem, "ageMin" | "ageMax">) {
  if (item.ageMin && item.ageMax) return `De ${item.ageMin} a ${item.ageMax} años`;
  if (item.ageMin) return `Desde los ${item.ageMin} años`;
  if (item.ageMax) return `Hasta los ${item.ageMax} años`;
  return "";
}
