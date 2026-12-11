import { NextRequest, NextResponse } from "next/server";

export function rejectCrossOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return null;

  const host = request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim()
    ?? request.nextUrl.protocol.slice(0, -1);
  let isSameOrigin = false;
  try {
    const submittedOrigin = new URL(origin);
    isSameOrigin = submittedOrigin.host.toLowerCase() === host?.toLowerCase()
      && submittedOrigin.protocol === `${protocol}:`;
  } catch {
    // Uma origem inválida não pode autorizar a requisição.
  }

  if (!isSameOrigin) {
    return NextResponse.json({ error: "Origem da requisição não permitida" }, { status: 403 });
  }
  return null;
}
