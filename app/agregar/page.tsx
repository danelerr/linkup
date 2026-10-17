import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/detail";
import { SiteShell } from "@/components/site-shell";
import {
  SubmissionForm,
  type SubmissionMode,
} from "@/components/submission-form";
import { buttonClass, textLinkClass } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { getOrganizations } from "@/lib/catalog";
import { getCurrentUser, signInPath } from "@/lib/session";

const modes: Record<string, SubmissionMode> = {
  startup: "startup",
  reclamo: "claim",
  correccion: "correction",
};

const headers: Record<SubmissionMode, { title: string; description: string }> =
  {
    opportunity: {
      title: "Publicar una oportunidad",
      description:
        "Empleos, pasantías, proyectos, programas o becas en startups. Revisamos cada una antes de publicarla.",
    },
    startup: {
      title: "Agregar una startup",
      description:
        "Para startups que todavía no están en LinkUp, aunque no tengan oportunidades abiertas.",
    },
    claim: {
      title: "Gestionar tu startup",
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
    <SiteShell>
      <div className="mx-auto max-w-[720px] pt-4 pb-24 sm:pt-8">
        <BackLink href="/">Volver a explorar</BackLink>
        <PageHeader className="mt-4" title={title} description={description} />
        {mode === "opportunity" && (
          <p className="mt-3 text-sm text-muted">
            ¿La startup no tiene oportunidades abiertas?{" "}
            <Link className={textLinkClass} href="/agregar?tipo=startup">
              Agrégala sola
            </Link>
          </p>
        )}
        {mode === "startup" && (
          <p className="mt-3 text-sm text-muted">
            ¿Tiene una oportunidad abierta?{" "}
            <Link className={textLinkClass} href="/agregar">
              Publícala y la startup entra con ella
            </Link>
          </p>
        )}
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
            className="mt-10"
            title="Ingresa para enviarla"
            actions={
              <Link className={buttonClass()} href={signInPath(returnTo, true)}>
                Ingresar
              </Link>
            }
          >
            Así podemos escribirte si necesitamos confirmar algo.
          </EmptyState>
        )}
      </div>
    </SiteShell>
  );
}
