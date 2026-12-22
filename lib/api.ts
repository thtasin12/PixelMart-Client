
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

export type ApiErrorBody = {
  success: false;
  message: string;
  requestId?: string;
};

export async function apiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  const headers = new Headers(init?.headers);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  // FormData needs the browser-generated multipart boundary.
  const isFormData =
    typeof FormData !== "undefined" &&
    init?.body instanceof FormData;

  if (
    init?.body &&
    !isFormData &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(
    `${API_BASE_URL}${normalizedPath}`,
    {
      ...init,
      headers,
      cache: init?.cache ?? "no-store",
      credentials: "include",
    }
  );

  const payload: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return payload as T;
}
