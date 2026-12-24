import { timingSafeEqual } from "node:crypto";
import { emailEnabled } from "@/lib/email";
import { sendDueNotices } from "@/lib/notices";

export const dynamic = "force-dynamic";
// Up to 60 emails, a little over half a second apart.
export const maxDuration = 120;

/** Vercel calls this once a day (vercel.json) with CRON_SECRET. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const received = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (
    !secret ||
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  )
    return Response.json({ error: "No autorizado." }, { status: 401 });
  if (!emailEnabled())
    return Response.json(
      { error: "Falta RESEND_API_KEY: no se envió nada." },
      { status: 503 },
    );
  const result = await sendDueNotices();
  console.log(
    `Avisos: ${result.sent} enviados, ${result.failed} fallidos, ${result.people} personas con algo pendiente.`,
  );
  return Response.json(result);
}
