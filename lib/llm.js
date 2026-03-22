import { PROVIDERS, PROVIDER_ORDER } from "./providers.js";

export async function callLLM(prompt) {
  for (const key of PROVIDER_ORDER) {
    const provider = PROVIDERS[key];
    const apiKey = process.env[provider.envKey];
    if (!apiKey) continue; // skip if key not configured

    let res;
    try {
      res = await fetch(`${provider.baseURL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: provider.model,
          max_tokens: 8000,
          temperature: 0.7,
          response_format: { type: "json_object" },
          messages: [{ role: "user", content: prompt }],
        }),
        signal: AbortSignal.timeout(25_000),
      });
    } catch {
      continue; // network error or timeout — try next provider
    }

    if (res.status === 429) continue; // rate limited — try next provider
    if (!res.ok) continue;

    let data;
    try {
      data = await res.json();
    } catch {
      continue;
    }

    const text = data.choices?.[0]?.message?.content ?? "";
    if (!text) continue;

    return { text, provider: provider.name };
  }

  throw new Error("All providers failed or rate limited.");
}
