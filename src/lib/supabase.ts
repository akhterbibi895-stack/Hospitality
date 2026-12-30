import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;
let cachedKey = "";

export function getSupabaseClient(url?: string, publishableKey?: string): SupabaseClient | null {
  const resolvedUrl = (url || import.meta.env.VITE_SUPABASE_URL || "").trim();
  const resolvedKey = (
    publishableKey ||
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    ""
  ).trim();

  if (!resolvedUrl || !resolvedKey) {
    return null;
  }
  const cacheSig = `${resolvedUrl}::${resolvedKey}`;
  if (cachedClient && cachedKey === cacheSig) {
    return cachedClient;
  }
  cachedClient = createClient(resolvedUrl, resolvedKey);
  cachedKey = cacheSig;
  return cachedClient;
}
