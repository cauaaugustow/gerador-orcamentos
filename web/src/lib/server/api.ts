const apiUrl = process.env.API_URL ?? "http://127.0.0.1:3001";

export async function callApi(path: string, init: RequestInit = {}) {
  try {
    return await fetch(new URL(path, apiUrl), { ...init, cache: "no-store" });
  } catch {
    return Response.json(
      { error: "API indisponível. Verifique se o servidor está em execução." },
      { status: 502 },
    );
  }
}

export async function forwardResponse(response: Response) {
  const headers: Record<string, string> = {
    "content-type": response.headers.get("content-type") ?? "application/json",
  };
  const contentDisposition = response.headers.get("content-disposition");
  if (contentDisposition) {
    headers["content-disposition"] = contentDisposition;
  }
  return new Response(await response.arrayBuffer(), {
    status: response.status,
    headers,
  });
}
