import { NextResponse } from "next/server";
import { z } from "zod";
import { decideResultCheck } from "@/lib/achievements";
import { getCurrentUser } from "@/lib/session";
import { getUserRole, syncUser } from "@/lib/user-data";

const schema = z.object({
  applicationId: z.uuid(),
  status: z.enum(["entrevista", "oferta", "seleccionada"]),
  decision: z.enum(["confirmed", "rejected"]),
  reason: z.string().trim().min(3).max(300),
});

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Debes ingresar." }, { status: 401 });
  await syncUser(user);
  const role = await getUserRole(user.userId);
  if (role !== "admin" && role !== "curator")
    return NextResponse.json({ error: "No tienes acceso." }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Escribe cómo lo comprobaste o qué faltó." },
      { status: 400 },
    );
  if (!(await decideResultCheck(user.userId, parsed.data)))
    return NextResponse.json(
      { error: "Ya se revisó, o es un resultado tuyo." },
      { status: 409 },
    );
  return NextResponse.json({ ok: true });
}
