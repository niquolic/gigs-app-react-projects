/** Error answered by the backend. The code is stable: use it to choose the message to show. */
export class ApiError extends Error {
  constructor(readonly status: number, message: string, readonly code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

/** Calls the backend through our own server, which adds the session. */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/backend${path}`, {
    ...init,
    headers: { ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
    cache: "no-store",
  });
  if (response.status === 401) throw new ApiError(401, "Session expirée. Reconnecte-toi.");
  if (response.status === 204) return undefined as T;
  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("json") ? await response.json() : await response.text();
  if (!response.ok) {
    const message = typeof payload === "string" ? payload : payload?.detail ?? payload?.message ?? "Une erreur est survenue.";
    throw new ApiError(response.status, message, payload?.code);
  }
  return payload as T;
}

export const send = <T,>(method: "POST" | "PUT", path: string, body?: unknown) =>
  request<T>(path, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
