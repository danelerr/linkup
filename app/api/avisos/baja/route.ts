import { isOffToken, setEmailNotices } from "@/lib/notices";

/**
 * Turns the emails off with the link they carry, without signing in. Mail
 * apps call it directly (RFC 8058); the page's own form comes back to it.
 */
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("u") ?? "";
  if (!userId || !isOffToken(userId, searchParams.get("t") ?? ""))
    return Response.json({ error: "Este enlace no es válido." }, { status: 400 });
  // An account that no longer exists gets nothing either: same answer.
  await setEmailNotices(userId, false);
  const form = await request.formData().catch(() => null);
  if (form?.get("volver"))
    return new Response(null, {
      status: 303,
      headers: { location: "/avisos/baja?listo=1" },
    });
  return Response.json({ ok: true });
}
