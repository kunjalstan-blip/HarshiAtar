// Address of the Cloudflare Worker that talks to OpenAI (see README.md).
// Leave empty to run the coach with built-in rules only.
// This file is public: put the address here, never the API key.
window.COACH_API = "";

// The family's Supabase project. The Project URL and publishable key are designed to be public:
// row-level security (supabase/schema.sql) decides who can read what. Never put a secret key here.
window.SYNC_CFG = { url: "https://yllaevsxdtfeetymnzdl.supabase.co", key: "sb_publishable_kwH2xk9eLGDs4xwLc3S_hA_60TaPcbI" };
