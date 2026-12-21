import { z } from "zod";
import { opportunityTypes } from "@/lib/catalog-types";
import { httpUrlSchema } from "@/lib/validation";

const optionalUrl = z.union([z.literal(""), httpUrlSchema]).default("");

export const submissionSchema = z
  .object({
    kind: z.enum(["startup", "opportunity", "claim", "correction"]),
    contactEmail: z
      .email()
      .max(200)
      .transform((email) => email.toLocaleLowerCase()),
    /** A startup already in LinkUp; otherwise the next three describe it. */
    organizationSlug: z.string().trim().max(120).default(""),
    organizationName: z.string().trim().max(120).default(""),
    websiteUrl: optionalUrl,
    startupDescription: z.string().trim().max(220).default(""),
    opportunityType: z
      .union([z.literal(""), z.enum(opportunityTypes)])
      .default(""),
    opportunityTitle: z.string().trim().max(160).default(""),
    sourceUrl: optionalUrl,
    /** The person says they represent the startup; roleUrl shows it. */
    represents: z.boolean().default(false),
    roleUrl: optionalUrl,
    notes: z.string().trim().max(1200).default(""),
    company: z.literal("").optional(),
  })
  .refine(
    (data) => data.kind !== "opportunity" || data.opportunityTitle.length >= 3,
    "Falta el título de la oportunidad.",
  );

export type SubmissionInput = z.infer<typeof submissionSchema>;

/** What a proposal keeps in submissions.payload. Older rows have none. */
export type SubmissionPayload = {
  organizationSlug?: string;
  startupDescription?: string;
  opportunityType?: string;
  represents?: boolean;
  roleUrl?: string;
};

/**
 * The public form's rules, in the order a person fills it. Returns the
 * message for the first missing piece, or null when the proposal is complete.
 */
export function proposalProblem(data: SubmissionInput): string | null {
  const newStartup = !data.organizationSlug;
  const describesStartup =
    data.kind === "startup" || (data.kind === "opportunity" && newStartup);
  if (describesStartup) {
    if (data.organizationName.length < 2) return "Falta el nombre de la organización.";
    if (!data.websiteUrl) return "Falta el sitio web de la organización.";
    if (data.startupDescription.length < 10)
      return "Cuenta en una línea qué hace la organización.";
  }
  if ((data.kind === "claim" || data.kind === "correction") && newStartup)
    return "Elige la organización.";
  if (data.kind === "opportunity") {
    if (!data.opportunityType) return "Elige el tipo de oportunidad.";
    if (data.opportunityTitle.length < 3)
      return "Falta el título de la oportunidad.";
    if (!data.sourceUrl) return "Falta el enlace a la publicación.";
  }
  if (data.kind === "claim" && !data.roleUrl)
    return "Falta un enlace que muestre tu rol en la organización.";
  if (data.kind === "correction") {
    if (data.notes.length < 10) return "Cuéntanos qué hay que corregir.";
    if (!data.sourceUrl) return "Falta un enlace que respalde la corrección.";
  }
  if (data.represents && !data.roleUrl)
    return "Falta un enlace que muestre tu rol en la organización.";
  return null;
}
