const accountIDPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

export class AccountError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function accountID(request) {
  const authorization = request.headers.get("Authorization");
  if (!authorization) return null;
  if (!/^Bearer \S+$/.test(authorization)) {
    throw new AccountError(401, "Sign in again to continue");
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (url && key) {
    const response = await fetch(new URL("/auth/v1/user", url), {
      headers: { Authorization: authorization, apikey: key },
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 401 || response.status === 403) {
      throw new AccountError(401, "Sign in again to continue");
    }
    if (response.ok) {
      const { id } = await response.json();
      if (typeof id === "string" && accountIDPattern.test(id)) return id;
    }
  }
  throw new AccountError(503, "Sign-in verification is temporarily unavailable");
}
