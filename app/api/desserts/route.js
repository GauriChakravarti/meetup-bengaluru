import { NextResponse } from "next/server";
import { callLLM } from "../../../lib/llm.js";

const VALID_TYPES = ["any", "Cafe", "Bakery", "Ice Cream / Gelato", "Mithai / Indian Sweets", "Juice Bar", "Bubble Tea"];

function buildDessertPrompt(midpoint, dessertType) {
  const typeInstruction = dessertType && dessertType !== "any"
    ? "All 3 must be " + dessertType + " spots. Do not suggest any other type."
    : "Offer variety — one cafe, one sweet/dessert shop, one ice cream or juice spot.";

  return [
    "You are a hyper-local Bengaluru food expert.",
    "",
    "Recommend exactly 3 places to end a day out in: " + midpoint + ", Bengaluru.",
    typeInstruction,
    "All places must currently be operating.",
    "",
    "Rules:",
    "- Real places only. No generic names.",
    "- Keep each field to 1 sentence.",
    "- Output ONLY a raw JSON array. No markdown, no backticks, no explanation.",
    JSON.stringify([
      { name: "string", type: "string", specialty: "string", address: "string", why: "string" },
      { name: "string", type: "string", specialty: "string", address: "string", why: "string" },
      { name: "string", type: "string", specialty: "string", address: "string", why: "string" },
    ]),
  ].join("\n");
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { body = {}; }

  const { midpoint, dessertType } = body;
  if (!midpoint || !midpoint.trim())
    return NextResponse.json({ error: "midpoint is required" }, { status: 400 });
  if (dessertType && !VALID_TYPES.includes(dessertType))
    return NextResponse.json({ error: "Invalid dessert type" }, { status: 400 });

  let text;
  try {
    ({ text } = await callLLM(buildDessertPrompt(midpoint.trim(), dessertType)));
  } catch {
    return NextResponse.json({ error: "AI unavailable. Try again." }, { status: 502 });
  }

  // Accept both array [...] and object-wrapped { dessert_options: [...] }
  const arrMatch = text.match(/\[[\s\S]*\]/);
  if (!arrMatch) {
    console.error("DESSERT PARSE_FAILED:", text.slice(0, 200));
    return NextResponse.json({ error: "Could not read options. Try again." }, { status: 500 });
  }

  let options;
  try { options = JSON.parse(arrMatch[0]); }
  catch { return NextResponse.json({ error: "Could not read options. Try again." }, { status: 500 }); }

  return NextResponse.json({ options });
}
