import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/detail";
import { SiteShell } from "@/components/site-shell";
import {
  SubmissionForm,
  type SubmissionMode,
} from "@/components/submission-form";
import { buttonClass, fieldLinkClass } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { getOrganizations } from "@/lib/catalog";
import { getCurrentUser, signInPath } from "@/lib/session";

const modes: Record<string, SubmissionMode> = {
  organizacion: "startup",
  startup: "startup",
  reclamo: "claim",
  correccion: "correction",
};

const headers: Record<SubmissionMode, { title: string; description: string }> =
  {
    opportunity: {
      title: "Publicar una oportunidad",
      description:
        "Becas, cursos, intercambios, voluntariados, concursos, pasantías o empleos. Revisamos cada una antes de publicarla.",
    },
    startup: {
      title: "Agregar una organización",
      description:
        "Para organizaciones que todavía no están en LinkUp, aunque no tengan oportunidades abiertas.",
    },
    claim: {
      title: "Gestionar tu organización",
      description:
        "Pide acceso a su panel para publicar oportunidades, sumar a tu equipo y ver postulaciones.",
    },
    correction: {
      title: "Corregir información",
      description:
        "Si un dato publicado cambió o es incorrecto, cuéntanos y lo revisamos.",
    },
  };

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}): Promise<Metadata> {
  const { title, description } =
    headers[modes[(await searchParams).tipo ?? ""] ?? "opportunity"];
  return { title, description, alternates: { canonical: "/agregar" } };
}

export default async function AddPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; startup?: string }>;
}) {
  const params = await searchParams;
  const mode = modes[params.tipo ?? ""] ?? "opportunity";
  const user = await getCurrentUser();
  const organizations = user
    ? (await getOrganizations()).map(({ slug, name }) => ({ slug, name }))
    : [];
  const returnTo = `/agregar?${new URLSearchParams(
    Object.entries(params).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  )}`;
  const { title, description } = headers[mode];
  return (
    <SiteShell
      field="var(--color-mint)"
      edge="var(--color-mint)"
      closing="search"
      bleed
      className="grain bg-mint"
    >
      <div className="pb-20">
        <div className="mx-auto max-w-[780px] px-4 pt-4 sm:px-6 sm:pt-8">
          <BackLink href="/" className="text-body">Volver</BackLink>
          <PageHeader
            className="mt-4"
            title={title}
            description={description}
          />
          {mode === "opportunity" && (
            <p className="mt-3 text-base text-body">
              ¿La organización no tiene oportunidades abiertas?{" "}
              <Link className={fieldLinkClass} href="/agregar?tipo=organizacion">
                Agrégala sola
              </Link>
            </p>
          )}
          {mode === "startup" && (
            <p className="mt-3 text-base text-body">
              ¿Tiene una oportunidad abierta?{" "}
              <Link className={fieldLinkClass} href="/agregar">
                Publícala y la organización entra con ella
              </Link>
            </p>
          )}
          <div className="taped mt-10 rounded-panel bg-paper p-6 pt-8 shadow-paper [--tape-r:2.5deg] [--tape-x:72%] sm:p-9 sm:pt-10">
            {user ? (
              <SubmissionForm
                key={mode}
                accountEmail={user.email}
                mode={mode}
                organizations={organizations}
                initialSlug={params.startup}
              />
            ) : (
              <EmptyState
                title="Ingresa para enviarla"
                actions={
                  <Link
                    className={buttonClass()}
                    href={signInPath(returnTo, true)}
                  >
                    Ingresar
                  </Link>
                }
              >
                Así podemos escribirte si necesitamos confirmar algo.
              </EmptyState>
            )}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
