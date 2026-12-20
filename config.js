// Address of the Cloudflare Worker that talks to OpenAI (see README.md).
// Leave empty to run the coach with built-in rules only.
// This file is public: put the address here, never the API key.
window.COACH_API = "";

// Live sync (Supabase). The URL and publishable key are safe to be public;
// the private family code is generated on Harshi's phone and never stored here.
// Leave empty to set them in the app: Parent view → Live sync.
window.SYNC_CFG = { url: "", key: "" };
