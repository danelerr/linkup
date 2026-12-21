import { todayIso } from "@/lib/dates";

export { formatShortDate } from "@/lib/dates";

export type PublicationStatus = "draft" | "published" | "closed";

export type Organization = {
  id: string;
  slug: string;
  name: string;
  monogram: string;
  shortDescription: string;
  description: string;
  industry: string;
  stage: string;
  teamSize: string;
  foundedYear: number;
  city: string;
  remotePolicy: string;
  hiring: boolean;
  verifiedAt: string;
  sourceLabel: string;
  isDemo: boolean;
  websiteUrl: string;
  /** Official logo (http/https). The monogram is used when it is missing. */
  logoUrl?: string;
  sourceUrl: string;
  status: PublicationStatus;
  updatedAt: string;
};

export type Opportunity = {
  id: string;
  slug: string;
  organizationSlug: string;
  title: string;
  summary: string;
  description: string;
  type: OpportunityType;
  area: string;
  level: string;
  modality: "Remoto" | "Híbrido" | "Presencial";
  location: string;
  countriesAccepted: string;
  dedication: string;
  compensation: string;
  compensationType: "Pagada" | "Beca" | "Por definir" | "No pagada";
  publishedAt: string;
  verifiedAt: string;
  closesAt?: string;
  /** Age range it is for; 0 or missing means no limit on that side. */
  ageMin?: number;
  ageMax?: number;
  applicationMode: "external" | "native";
  managedByLinkUp: boolean;
  responsibilities: string[];
  requirements: string[];
  desirable: string[];
  sourceLabel: string;
  sourceUrl: string;
  applicationUrl: string;
  isDemo: boolean;
  status: PublicationStatus;
  updatedAt: string;
};

export function isOpportunityOpen(
  opportunity: Pick<Opportunity, "status" | "closesAt">,
  today = todayIso(),
) {
  return (
    opportunity.status === "published" &&
    (!opportunity.closesAt || opportunity.closesAt >= today)
  );
}

export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .trim();
}

// D-034. Order is the order people see them in menus.
export const opportunityTypes = [
  "Beca",
  "Curso",
  "Intercambio",
  "Voluntariado",
  "Liderazgo",
  "Concurso",
  "Pasantía",
  "Empleo",
] as const;
export type OpportunityType = (typeof opportunityTypes)[number];

/** The type as LinkUp writes it, whatever the case or the accents typed. */
export function canonicalOpportunityType(value: string): OpportunityType | undefined {
  const normalized = normalizeText(value);
  return opportunityTypes.find((type) => normalizeText(type) === normalized);
}

export const modalities = ["Remoto", "Híbrido", "Presencial"] as const;
