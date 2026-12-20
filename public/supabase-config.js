// Supabase browser configuration.
// The publishable/anon key is intended for browser use. NEVER expose service_role keys here.
window.supabaseClient = window.supabase
  ? window.supabase.createClient(
      "https://wumamubprvppmckenofe.supabase.co",
      "sb_publishable_W7Wbv4stuVqsraGB5Q51eQ_aJQuVksI",
      {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true
        }
      }
    )
  : null;
