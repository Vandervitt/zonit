import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { ApiErrors } from "@/lib/constants";
import {
  ACTIVATION_EVENTS,
  recordActivationEvent,
  type ActivationEvent,
} from "@/lib/activation-events";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: ApiErrors.UNAUTHORIZED }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return NextResponse.json({ error: ApiErrors.BAD_REQUEST }, { status: 400 });
  }

  const event = typeof body.event === "string" ? body.event : "";
  if (!(ACTIVATION_EVENTS as readonly string[]).includes(event)) {
    return NextResponse.json({ error: ApiErrors.BAD_REQUEST }, { status: 400 });
  }

  const pageId = typeof body.pageId === "string" ? body.pageId.slice(0, 64) : null;
  const detail = typeof body.detail === "string" ? body.detail.slice(0, 200) : null;

  await recordActivationEvent({
    userId: session.user.id,
    event: event as ActivationEvent,
    pageId,
    detail,
  });

  return new NextResponse(null, { status: 204 });
}
