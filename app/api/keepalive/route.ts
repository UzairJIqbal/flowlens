import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

// A free Supabase project pauses after a week without database activity, so an
// external cron calls this once a day to make a real read happen.
//
// It reads with the admin client because there's no member behind the request
// for a policy to judge, and the anon role sees nothing. That bypasses no
// policy for anyone: the row is read only to touch the database and never
// leaves this handler. Success means the query ran, not that a row came back.

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  if (!authorised(req.nextUrl.searchParams.get("key"))) {
    return Response.json({ ok: false }, { status: 401 });
  }
  try {
    const { error } = await createAdminClient().from("organizations").select("id").limit(1);
    if (error) return Response.json({ ok: false }, { status: 500 });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true, db: "supabase", at: new Date().toISOString() });
}

// An unset secret refuses every key, so an empty ?key= can't match an empty
// secret. Both sides are hashed first so the comparison is constant-time
// regardless of length.
function authorised(key: string | null): boolean {
  const secret = process.env.KEEPALIVE_SECRET?.trim();
  if (!secret || !key) return false;
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(key), digest(secret));
}
