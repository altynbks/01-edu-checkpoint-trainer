import { AuthClient } from "@supabase/auth-js";

const url = process.env.REACT_APP_SUPABASE_URL;
const key = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;

export const auth = url && key ? new AuthClient({
  url: new URL("/auth/v1", url).href,
  headers: { apikey: key, Authorization: "Bearer " + key },
  flowType: "pkce",
  storageKey: "checkpoint.account",
  persistSession: true,
  autoRefreshToken: true,
  detectSessionInUrl: true,
}) : undefined;
