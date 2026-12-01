/* Supabase browser client.
   URL and publishable key are public browser configuration, not secrets.
   Never put a service-role key or database password in this file. */
(() => {
  const config = window.MP7_SUPABASE_CONFIG || {};
  let client = null;

  function isConfigured() {
    return typeof config.url === "string" &&
      /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(config.url.trim()) &&
      typeof config.publishableKey === "string" &&
      config.publishableKey.trim().length > 20;
  }

  function getClient() {
    if (!isConfigured()) throw new Error("The Harbor account backend has not been configured yet.");
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      throw new Error("The Supabase client library did not load. Check your connection and refresh.");
    }
    if (!client) {
      client = window.supabase.createClient(
        config.url.trim().replace(/\/$/, ""),
        config.publishableKey.trim(),
        { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true } }
      );
    }
    return client;
  }

  window.MP7HarborBackend = Object.freeze({ isConfigured, getClient });
})();