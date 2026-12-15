import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { callApi, forwardResponse } from "@/lib/server/api";
import { rejectCrossOrigin } from "@/lib/server/origin";

const isUuid = (value: string) => /^[0-9a-f-]{36}$/i.test(value);

const allowedGet = (path: string[]) =>
  (path.length === 1 && ["me", "clients", "proposals"].includes(path[0]!)) ||
  (path.length === 2 && path[0] === "proposals" && isUuid(path[1]!)) ||
  (path.length === 3 && path[0] === "proposals" && isUuid(path[1]!) && path[2] === "pdf");

const allowedPost = (path: string[]) =>
  (path.length === 1 && ["clients", "proposals"].includes(path[0]!)) ||
  (path.length === 3 && path[0] === "proposals" && isUuid(path[1]!) && path[2] === "send");

async function handle(request: NextRequest, path: string[], method: "GET" | "POST") {
  if (method === "POST") {
    const rejected = rejectCrossOrigin(request);
    if (rejected) return rejected;
  }
  const isAllowed = method === "GET" ? allowedGet(path) : allowedPost(path);
  if (!isAllowed) {
    return NextResponse.json({ error: "Rota não encontrada" }, { status: 404 });
  }
  const token = (await cookies()).get("orcamentos_session")?.value;
  if (!token) return NextResponse.json({ error: "Entre para continuar" }, { status: 401 });
  const response = await callApi(`/${path.join("/")}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      ...(method === "POST" ? { "content-type": "application/json" } : {}),
    },
    ...(method === "POST" ? { body: await request.text() } : {}),
  });
  return forwardResponse(response);
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return handle(request, (await context.params).path, "GET");
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return handle(request, (await context.params).path, "POST");
}
