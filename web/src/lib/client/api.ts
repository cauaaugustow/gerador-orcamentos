export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...init?.headers,
    },
  });
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error || "Não foi possível concluir a operação.");
  }
  return body as T;
}

export async function apiDownload(path: string, fallbackFilename: string): Promise<void> {
  const response = await fetch(`/api${path}`);
  if (!response.ok) {
    let message = "Não foi possível gerar o arquivo.";
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
    } catch {
      // mantém mensagem padrão
    }
    throw new Error(message);
  }

  const disposition = response.headers.get("content-disposition") ?? "";
  const match = /filename="([^"]+)"/i.exec(disposition);
  const filename = match?.[1] || fallbackFilename;

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
