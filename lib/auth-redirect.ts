export type UserRole = "admin" | "seller" | "buyer";

const AUTH_LOOP_PREFIXES = ["/login", "/register", "/unauthorized", "/api"];
const BUYER_ONLY_PREFIXES = ["/become-a-seller", "/checkout", "/profile"];

export function normalizeRole(role: string | null | undefined): UserRole {
  if (role === "admin" || role === "seller") {
    return role;
  }

  return "buyer";
}

export function dashboardPathForRole(role: string | null | undefined): string {
  return `/dashboard/${normalizeRole(role)}`;
}

function normalizePathname(pathname: string): string {
  if (pathname.length > 1) {
    return pathname.replace(/\/+$/, "") || "/";
  }

  return pathname;
}

function matchesPathPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function parseSafeRelativeUrl(next: string | null | undefined): URL | null {
  if (!next || typeof next !== "string") {
    return null;
  }

  if (
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(next)
  ) {
    return null;
  }

  try {
    const parsed = new URL(next, "http://pixelmart.local");

    if (parsed.origin !== "http://pixelmart.local") {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function safeNextPath(next: string | null | undefined): string | null {
  const parsed = parseSafeRelativeUrl(next);

  if (!parsed) {
    return null;
  }

  const pathname = normalizePathname(parsed.pathname);

  if (AUTH_LOOP_PREFIXES.some((prefix) => matchesPathPrefix(pathname, prefix))) {
    return null;
  }

  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function resolvePostLoginDestination(
  role: string | null | undefined,
  next: string | null | undefined,
): string {
  const normalizedRole = normalizeRole(role);
  const fallback = dashboardPathForRole(normalizedRole);
  const candidate = safeNextPath(next);

  if (!candidate) {
    return fallback;
  }

  const parsed = parseSafeRelativeUrl(candidate);

  if (!parsed) {
    return fallback;
  }

  const pathname = normalizePathname(parsed.pathname);

  if (pathname === "/dashboard") {
    return fallback;
  }

  if (matchesPathPrefix(pathname, "/dashboard")) {
    if (matchesPathPrefix(pathname, "/dashboard/admin")) {
      return normalizedRole === "admin" ? candidate : fallback;
    }

    if (matchesPathPrefix(pathname, "/dashboard/seller")) {
      return normalizedRole === "seller" ? candidate : fallback;
    }

    if (matchesPathPrefix(pathname, "/dashboard/buyer")) {
      return normalizedRole === "buyer" ? candidate : fallback;
    }

    return fallback;
  }

  if (BUYER_ONLY_PREFIXES.some((prefix) => matchesPathPrefix(pathname, prefix))) {
    return normalizedRole === "buyer" ? candidate : fallback;
  }

  return candidate;
}
