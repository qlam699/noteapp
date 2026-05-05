import { NextResponse } from "next/server";

// Disabled: cleanup happens lazily on the list endpoint using the caller's
// OAuth token. Enabling this cron requires a multi-user token store so the
// scheduler can delete gists owned by each user. See README.
export async function GET(req: Request) {
  const expected = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!expected || auth !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(
    { ok: false, reason: "Cron disabled — lazy cleanup runs per request." },
    { status: 501 }
  );
}
