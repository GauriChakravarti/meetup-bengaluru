// Both providers use OpenAI-compatible chat completions format.
// Swap order here to change primary/fallback. Nothing else changes.
export const PROVIDERS = {
  gemini: {
    name:    "Gemini 2.5 Flash",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
    model:   "gemini-2.5-flash",
    envKey:  "GEMINI_KEY",
    // Free tier: 250 req/day, 10 RPM. No credit card.
    // Get key: aistudio.google.com -> Get API key
  },
  groq: {
    name:    "Groq / Llama 3.3",
    baseURL: "https://api.groq.com/openai/v1",
    model:   "llama-3.3-70b-versatile",
    envKey:  "GROQ_KEY",
    // Free tier: 1,000 req/day, 30 RPM. No credit card.
    // Get key: console.groq.com
  },
};

// Order matters: first = primary, second = fallback
export const PROVIDER_ORDER = ["gemini", "groq"];
