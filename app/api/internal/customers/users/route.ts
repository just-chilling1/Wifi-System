import { NextResponse } from "next/server";
import { supportPlaneAuthError } from "@/lib/support-plane-auth";
import { listNewestUsers, searchUsers } from "@/lib/support-users";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = supportPlaneAuthError(request);
  if (denied) return denied;

  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  try {
    const users = q ? await searchUsers(q, 25) : await listNewestUsers(25);
    return NextResponse.json({ users });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not load users.";
    const status = /SUPPORT_PLANE_SECRET|SUPABASE_SERVICE_ROLE_KEY|NEXT_PUBLIC_SUPABASE_URL/i.test(
      message
    )
      ? 503
      : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
