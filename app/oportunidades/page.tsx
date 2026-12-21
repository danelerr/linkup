import { redirect } from "next/navigation";
import { canonicalOpportunityType } from "@/lib/catalog-types";

/**
 * Opportunities live on the home page. Old links with a type keep it in the
 * sentence; any other directory filter goes to the startup directory.
 */
export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const directory = new URLSearchParams({ abiertas: "1" });
  let filtered = false;
  for (const [key, value] of Object.entries(params)) {
    if (typeof value !== "string" || key === "vista" || key === "pais")
      continue;
    directory.set(key, value);
    if (key !== "tipo" && key !== "abiertas") filtered = true;
  }
  if (filtered) redirect(`/organizaciones?${directory.toString()}`);
  const type =
    typeof params.tipo === "string" ? canonicalOpportunityType(params.tipo) : undefined;
  redirect(type ? `/?tipo=${encodeURIComponent(type)}` : "/");
}
