import { AuthSessionData } from "@/types";
import { env } from "./env";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export type RefreshResult =
  | { status: "ok"; data: AuthSessionData }
  | { status: "inactive"; message: string }
  | { status: "unauthenticated" };

let inMemoryAccessToken: string | null = null;
let pendingRefreshPromise: Promise<RefreshResult> | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

async function performRequest<T>(
  path: string,
  options: RequestInit = {},
  tokenOverride?: string | null
): Promise<{ response: Response; payload: ApiResponse<T> | null }> {
  const url = `${env.apiUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const token = tokenOverride !== undefined ? tokenOverride : inMemoryAccessToken;

  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers,
  });

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;
  return { response, payload };
}

export async function refreshAuthSessionWithStatus(): Promise<RefreshResult> {
  if (!pendingRefreshPromise) {
    pendingRefreshPromise = (async (): Promise<RefreshResult> => {
      try {
        const { response, payload } = await performRequest<AuthSessionData>(
          "/auth/refresh",
          { method: "POST" },
          null
        );

        if (response.status === 403) {
          inMemoryAccessToken = null;
          return {
            status: "inactive",
            message:
              payload?.message ??
              "Your account has been deactivated. Contact an administrator.",
          };
        }

        if (!response.ok || !payload?.success || !payload.data) {
          inMemoryAccessToken = null;
          return { status: "unauthenticated" };
        }

        inMemoryAccessToken = payload.data.accessToken;
        return { status: "ok", data: payload.data };
      } catch {
        inMemoryAccessToken = null;
        return { status: "unauthenticated" };
      } finally {
        pendingRefreshPromise = null;
      }
    })();
  }

  return pendingRefreshPromise;
}

export async function refreshAuthSession(): Promise<AuthSessionData | null> {
  const result = await refreshAuthSessionWithStatus();
  return result.status === "ok" ? result.data : null;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retryOnUnauthorized = true
): Promise<ApiResponse<T>> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  let { response, payload } = await performRequest<T>(normalizedPath, options);

  const isAuthBypassPath =
    normalizedPath === "/auth/login" ||
    normalizedPath === "/auth/refresh" ||
    normalizedPath === "/auth/logout";

  if (response.status === 401 && retryOnUnauthorized && !isAuthBypassPath) {
    const refreshed = await refreshAuthSession();
    if (refreshed?.accessToken) {
      ({ response, payload } = await performRequest<T>(
        normalizedPath,
        options,
        refreshed.accessToken
      ));
    }
  }

  if (!response.ok || !payload?.success) {
    throw new ApiClientError(
      payload?.message ?? `Request failed with status ${response.status}`,
      response.status,
      (payload as { code?: string } | null)?.code
    );
  }

  return payload;
}

