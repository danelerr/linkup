import { NextResponse } from "next/server";
import { z } from "zod";
import { setEmailNotices } from "@/lib/notices";
import { getCurrentUser } from "@/lib/session";
import { syncUser } from "@/lib/user-data";

const schema = z.object({ enabled: z.boolean() });

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Debes ingresar." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  await syncUser(user);
  await setEmailNotices(user.userId, parsed.data.enabled);
  return NextResponse.json({ ok: true, enabled: parsed.data.enabled });
}
