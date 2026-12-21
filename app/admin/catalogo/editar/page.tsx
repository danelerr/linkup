import { notFound } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { CatalogEditor } from "@/components/catalog-editor";
import { BackLink, Notice } from "@/components/detail";
import { WorkspaceShell } from "@/components/workspace-shell";
import { PageHeader } from "@/components/ui/layout";
import { requireOperator } from "@/lib/permissions";
import {
  getOrganizations,
  organizationBySlug,
  opportunityBySlug,
} from "@/lib/catalog";
import { slugify } from "@/lib/catalog-import-columns";
import { opportunityTypes, type OpportunityType } from "@/lib/catalog-types";
import { todayIso } from "@/lib/dates";
import type { SubmissionPayload } from "@/lib/submission-input";
import { getSubmissionById } from "@/lib/user-data";
import { isSafeHttpUrl } from "@/lib/validation";

export const metadata = {
  title: "Editar catálogo",
  robots: { index: false, follow: false },
};
export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { role } = await requireOperator("/admin/catalogo");
  const query = await searchParams;
  const kind = query.tipo === "opportunity" ? "opportunity" : "startup";
  const existing = query.slug
    ? kind === "startup"
      ? await organizationBySlug(query.slug, true)
      : await opportunityBySlug(query.slug, true)
    : undefined;
  if (query.slug && !existing) notFound();
  const submission = query.envio
    ? await getSubmissionById(query.envio)
    : undefined;
  if (query.envio && (!submission || submission.status !== "pending"))
    notFound();
  const payload = (submission?.payload ?? {}) as SubmissionPayload;
  // An opportunity that came with a new startup: the startup goes first.
  const preparing = submission?.kind === "opportunity" && kind === "startup";
  const proposedType = opportunityTypes.find(
    (type) => type === payload.opportunityType,
  );
  const today = todayIso();
  const organizations = await getOrganizations(true);
  const proposedSlug = !submission
    ? ""
    : kind === "startup"
      ? slugify(submission.organizationName)
      : slugify(
          `${submission.opportunityTitle} ${payload.organizationSlug ?? submission.organizationName}`,
        );
  const initial = existing
    ? { ...existing }
    : {
        slug: proposedSlug,
        status: "draft",
        sourceLabel: "Fuente oficial",
        sourceUrl:
          (kind === "startup" ? submission?.websiteUrl : "") ||
          submission?.sourceUrl ||
          "",
        verifiedAt: today,
        isDemo: false,
        ...(kind === "startup"
          ? {
              name: submission?.organizationName || "",
              monogram:
                submission?.organizationName.slice(0, 2).toUpperCase() || "",
              shortDescription: payload.startupDescription || "",
              description: "",
              industry: "",
              stage: "",
              teamSize: "",
              foundedYear: 0,
              city: "",
              remotePolicy: "",
              websiteUrl: submission?.websiteUrl || "",
              logoUrl: "",
            }
          : {
              title: submission?.opportunityTitle || "",
              organizationSlug:
                payload.organizationSlug ||
                organizations.find(
                  (item) =>
                    item.name.toLocaleLowerCase() ===
                    submission?.organizationName.toLocaleLowerCase(),
                )?.slug ||
                "",
              summary: "",
              description: "",
              type: (proposedType ?? "Beca") as OpportunityType,
              area: "",
              level: "",
              modality: "Remoto",
              location: "",
              countriesAccepted: "",
              dedication: "",
              compensation: "Por confirmar",
              compensationType: "Por definir",
              closesAt: "",
              ageMin: 0,
              ageMax: 0,
              applicationMode: "external",
              applicationUrl: submission?.sourceUrl || "",
              responsibilities: [],
              requirements: [],
              desirable: [],
            }),
      };
  return (
    <WorkspaceShell nav={<AdminNav canManagePeople={role === "admin"} />}>
      <div className="grid gap-8">
        <BackLink href="/admin/catalogo">Catálogo</BackLink>
        <PageHeader
          className="-mt-4"
          eyebrow="Operación"
          title={`${existing ? "Editar" : "Agregar"} ${kind === "startup" ? "startup" : "oportunidad"}`}
          description="Información clara, con una fuente y un estado explícitos."
        />
        {preparing && (
          <Notice title="Primero la startup">
            Esta oportunidad llegó con una startup que no está en LinkUp.
            Guárdala publicada y seguirás con la oportunidad.
          </Notice>
        )}
        {submission && payload.represents && !preparing && (
          <Notice title="Dice representar a la startup">
            {payload.roleUrl && isSafeHttpUrl(payload.roleUrl) ? (
              <a
                className="break-all text-action hover:underline"
                href={payload.roleUrl}
                target="_blank"
                rel="noreferrer"
              >
                {payload.roleUrl}
              </a>
            ) : (
              "No dejó un enlace de su rol."
            )}
          </Notice>
        )}
        {submission?.notes && (
          <Notice title="Comentario del envío">{submission.notes}</Notice>
        )}
        <CatalogEditor
          key={`${kind}:${query.slug || "new"}`}
          kind={kind}
          initial={initial}
          existingSlug={query.slug}
          submissionId={submission?.id}
          preparing={preparing}
          grantAccessTo={
            submission && payload.represents && !preparing
              ? submission.contactEmail
              : undefined
          }
          organizations={organizations.map(({ slug, name }) => ({
            slug,
            name,
          }))}
        />
      </div>
    </WorkspaceShell>
  );
}
