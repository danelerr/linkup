import { NextResponse } from "next/server";
import { isUniqueViolation } from "@/db";
import { organizationBySlug } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/session";
import {
  createSubmission,
  syncUser,
  tooManyRecentSubmissions,
} from "@/lib/user-data";
import { proposalProblem, submissionSchema } from "@/lib/submission-input";
import { duplicateSubmission } from "@/lib/submission-ingest";

export async function POST(request: Request) {
  // Every proposal is tied to an account, which is also its contact address.
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json(
      { error: "Ingresa a tu cuenta para proponer información." },
      { status: 401 },
    );
  const body = await request.json().catch(() => null);
  const parsed = submissionSchema.safeParse(
    body && typeof body === "object"
      ? { ...body, contactEmail: user.email }
      : body,
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Revisa los datos y los enlaces." },
      { status: 400 },
    );
  const problem = proposalProblem(parsed.data);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });
  const { company: _company, ...data } = parsed.data;
  void _company;

  let organizationName = data.organizationName;
  if (data.organizationSlug) {
    const organization = await organizationBySlug(data.organizationSlug);
    if (!organization)
      return NextResponse.json(
        { error: "Esa organización no está publicada en LinkUp." },
        { status: 400 },
      );
    organizationName = organization.name;
  }
  // The link a reviewer opens first: the posting, the startup's site, the
  // page showing the person's role, or the source of a correction.
  const sourceUrl =
    data.kind === "startup"
      ? data.websiteUrl
      : data.kind === "claim"
        ? data.roleUrl
        : data.sourceUrl;

  await syncUser(user);
  if (await duplicateSubmission(data.kind, sourceUrl, organizationName))
    return NextResponse.json(
      {
        error:
          data.kind === "startup"
            ? "Esta organización ya está en LinkUp o en revisión."
            : "Esta publicación ya está en LinkUp o en revisión.",
      },
      { status: 409 },
    );
  if (await tooManyRecentSubmissions(user.userId))
    return NextResponse.json(
      {
        error:
          "Llegaste al límite de 5 envíos por día. Intenta de nuevo mañana.",
      },
      { status: 429 },
    );
  const newStartup = !data.organizationSlug;
  try {
    const id = await createSubmission({
      userId: user.userId,
      contactEmail: data.contactEmail,
      kind: data.kind,
      organizationName,
      websiteUrl: newStartup ? data.websiteUrl : "",
      opportunityTitle: data.kind === "opportunity" ? data.opportunityTitle : "",
      sourceUrl,
      notes: data.notes,
      payload: {
        ...(data.organizationSlug && {
          organizationSlug: data.organizationSlug,
        }),
        ...(newStartup &&
          data.startupDescription && {
            startupDescription: data.startupDescription,
          }),
        ...(data.opportunityType && { opportunityType: data.opportunityType }),
        ...(data.represents && { represents: true, roleUrl: data.roleUrl }),
      },
    });
    return NextResponse.json(
      { ok: true, id, status: "pending" },
      { status: 201 },
    );
  } catch (error) {
    if (isUniqueViolation(error))
      return NextResponse.json(
        { error: "Esta publicación ya está en revisión." },
        { status: 409 },
      );
    throw error;
  }
}
