export type AuthSession = {
  user?: {
    role?: string;
  } | null;
} | null;

const apiProxyTarget = process.env.API_PROXY_TARGET ?? "http://localhost:5000";

export async function getAuthSession(
  cookieHeader: string,
): Promise<AuthSession> {
  const response = await fetch(
    new URL("/api/auth/get-session", apiProxyTarget),
    {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    },
  );
  if (!response.ok) {
    throw new Error(`Session lookup failed: ${response.status}`);
  }
  return response.json() as Promise<AuthSession>;
}

export function isAuthSessionCookieName(name: string): boolean {
  return (
    name.replace(/^__(?:Secure|Host)-/, "") === "better-auth.session_token"
  );
}
