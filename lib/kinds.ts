import { canonicalOpportunityType, type OpportunityType } from "@/lib/catalog-types";

export type KindKey =
  | "beca"
  | "curso"
  | "inter"
  | "volun"
  | "lider"
  | "conc"
  | "pas"
  | "emp";

export type Kind = {
  /** Sticker id (components/stickers.tsx) and color tokens (globals.css). */
  key: KindKey;
  /** What follows "y busco" in the home sentence. */
  sought: string;
  /** "Es … de NexoPay" on a card. */
  article: string;
  /** One opportunity's kind, on its detail page and in forms. */
  name: string;
  /** Sticker label and menu name. */
  plural: string;
};

export const kinds: Record<OpportunityType, Kind> = {
  Beca: {
    key: "beca",
    name: "Beca",
    sought: "una beca",
    article: "una beca",
    plural: "Becas",
  },
  Curso: {
    key: "curso",
    name: "Curso o taller",
    sought: "un curso o taller",
    article: "un curso o taller",
    plural: "Cursos y talleres",
  },
  Intercambio: {
    key: "inter",
    name: "Intercambio",
    sought: "un intercambio",
    article: "un intercambio",
    plural: "Intercambios",
  },
  Voluntariado: {
    key: "volun",
    name: "Voluntariado",
    sought: "un voluntariado",
    article: "un voluntariado",
    plural: "Voluntariados",
  },
  Liderazgo: {
    key: "lider",
    name: "Liderazgo",
    sought: "liderazgo",
    article: "un programa de liderazgo",
    plural: "Liderazgo",
  },
  Concurso: {
    key: "conc",
    name: "Concurso",
    sought: "un concurso",
    article: "un concurso",
    plural: "Concursos",
  },
  Pasantía: {
    key: "pas",
    name: "Pasantía",
    sought: "una pasantía",
    article: "una pasantía",
    plural: "Pasantías",
  },
  Empleo: {
    key: "emp",
    name: "Empleo",
    sought: "un empleo",
    article: "un empleo",
    plural: "Empleos",
  },
};

/** A type LinkUp does not know is drawn as an Empleo instead of breaking the page. */
export function kindOf(type: string): Kind {
  return kinds[canonicalOpportunityType(type) ?? "Empleo"];
}
