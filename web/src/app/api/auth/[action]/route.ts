import { NextRequest, NextResponse } from "next/server";
import { callApi } from "@/lib/server/api";
import { rejectCrossOrigin } from "@/lib/server/origin";

const cookieName = "orcamentos_session";

export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  const { action } = await context.params;
  if (!["login", "register", "logout"].includes(action)) {
    return NextResponse.json({ error: "Rota não encontrada" }, { status: 404 });
  }

  if (action === "logout") {
    const response = NextResponse.json({ ok: true });
    response.cookies.delete(cookieName);
    return response;
  }

  const response = await callApi(`/auth/${action}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: await request.text(),
  });
  const payload: unknown = await response.json();
  if (!response.ok || !payload || typeof payload !== "object" || !("token" in payload) || typeof payload.token !== "string") {
    return NextResponse.json(payload, { status: response.status });
  }

  const { token, ...data } = payload;
  const result = NextResponse.json(data, { status: response.status });
  result.cookies.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return result;
}
