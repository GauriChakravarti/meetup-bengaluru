import { NextResponse } from "next/server";
import { cache }                            from "../../../lib/cache.js";
import { buildPrompt, buildSurprisePrompt } from "../../../lib/prompt.js";
import { validateInputs }                   from "../../../lib/validate.js";
import { callLLM }                          from "../../../lib/llm.js";

const RATE_LIMIT = new Map();

export async function POST(request) {
  // --- Rate limiting (per IP, RATE_LIMIT_MAX req/hr) ---
  const ip  = request.headers.get("x-forwarded-for") ?? "unknown";
  const now = Date.now();
  const rl  = RATE_LIMIT.get(ip) ?? { count: 0, resetAt: now + 3_600_000 };
  if (now > rl.resetAt) { rl.count = 0; rl.resetAt = now + 3_600_000; }
  rl.count++;
  RATE_LIMIT.set(ip, rl);

  const limit = Number(process.env.RATE_LIMIT_MAX ?? 10);
  const headers = {
    "X-RateLimit-Remaining": String(Math.max(0, limit - rl.count)),
    "X-RateLimit-Reset": String(Math.ceil(rl.resetAt / 1000)),
  };

  if (rl.count > limit) {
    return NextResponse.json(
      { error: "RATE_LIMITED", message: "Too many plans. Give it a minute.", retryAfter: Math.ceil((rl.resetAt - now) / 1000) },
      { status: 429, headers }
    );
  }

  // --- Input validation ---
  let body;
  try { body = await request.json(); } catch { body = {}; }
  const { locA, locB, vibe, cuisine, meetTime, activityTheme, regenerate, forceMidpoint, day } = body;
  const validationError = validateInputs(locA, locB, vibe, cuisine, meetTime, activityTheme, day);
  if (validationError)
    return NextResponse.json({ error: "INVALID_INPUT", message: validationError }, { status: 400 });

  // --- Cache lookup (skip if regenerate:true) ---
  const cacheKey = `${locA.toLowerCase().trim()}|${locB.toLowerCase().trim()}|${vibe}|${cuisine ?? "any"}|${meetTime ?? ""}|${activityTheme ?? "any"}|${forceMidpoint ?? ""}|${day ?? "Saturday"}`;
  if (!regenerate) {
    const hit = cache.get(cacheKey);
    if (hit) return NextResponse.json({ plan: hit, cached: true, provider: "cache" }, { headers });
  }

  const isSurprise = vibe === "surprise us";
  const prompt = isSurprise
    ? buildSurprisePrompt(locA, locB, meetTime, day)
    : buildPrompt(locA, locB, vibe, cuisine, meetTime, activityTheme, forceMidpoint, day);

  // --- Call LLM (Gemini primary, Groq fallback) ---
  let text, provider;
  try {
    ({ text, provider } = await callLLM(prompt));
  } catch {
    return NextResponse.json(
      { error: "ALL_PROVIDERS_FAILED", message: "Both AI providers are unavailable. Try again in a minute." },
      { status: 502, headers }
    );
  }

  // --- Parse JSON ---
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) {
    console.error("PARSE_FAILED — no JSON in response:", text.slice(0, 300));
    return NextResponse.json({ error: "PARSE_FAILED", message: "Could not read plan. Try again." }, { status: 500, headers });
  }

  let plan;
  try {
    plan = JSON.parse(match[0]);
  } catch (e) {
    console.error("PARSE_FAILED — invalid JSON:", e.message);
    return NextResponse.json({ error: "PARSE_FAILED", message: "Could not read plan. Try again." }, { status: 500, headers });
  }

  // --- Cache and return ---
  const ttl = Number(process.env.CACHE_TTL_HOURS ?? 24) * 3_600_000;
  if (ttl > 0) cache.set(cacheKey, plan, ttl);

  return NextResponse.json({ plan, cached: false, provider }, { headers });
}
