const DAY_CONTEXT = {
  Monday:    "It's a Monday — weekday, light traffic outside rush hours (8–10 AM, 6–8 PM). Restaurants are uncrowded and easy to walk into. Minimal Ola/Uber surge.",
  Tuesday:   "It's a Tuesday — lightest weekday. Restaurants are quiet, no wait times expected. Surge pricing rarely applies.",
  Wednesday: "It's a Wednesday — mid-week. Standard traffic. Restaurants moderately busy at lunch. Some surge during rush hour.",
  Thursday:  "It's a Thursday — pre-weekend energy. Traffic moderate. Popular dinner spots start filling up post 7 PM. Mild surge in evenings.",
  Friday:    "It's a Friday — evening rush is heavy (6–8 PM especially). Restaurants and bars fill up fast after 7 PM, book ahead or arrive early. Surge pricing very likely on Ola/Uber/Rapido in the evening.",
  Saturday:  "It's a Saturday — peak weekend day. Expect heavy traffic throughout the day. Popular restaurants are packed 12–2 PM and 7–9 PM — factor in wait times. Surge pricing very likely on Ola/Uber/Rapido, especially after 6 PM.",
  Sunday:    "It's a Sunday — brunch and lunch spots are crowded 10 AM–1 PM. Traffic lighter than Saturday but some areas have religious/market congestion. Surge pricing possible in peak hours. Some restaurants close early.",
};

export function getMealType(meetTime) {
  if (!meetTime) return "lunch";
  const [h, m] = meetTime.split(":").map(Number);
  const mins = h * 60 + (m || 0);
  if (mins < 7 * 60)   return "lunch";      // before 7am — fallback
  if (mins < 10 * 60)  return "breakfast";  // 7:00–9:59
  if (mins < 12 * 60)  return "brunch";     // 10:00–11:59
  if (mins < 16 * 60)  return "lunch";      // 12:00–15:59
  if (mins < 19 * 60)  return "cafe";       // 16:00–18:59
  return "dinner";                           // 19:00+
}

const MEAL_META = {
  breakfast: {
    label:       "Breakfast",
    planLine:    "Plan format: Breakfast together, then a morning activity, then wrap up with a mid-morning cafe or juice stop.",
    step2:       "2. Recommend exactly 3 real breakfast spots in the midpoint area (restaurants or cafes serving breakfast until at least 10 AM — idli joints, filter coffee houses, all-day breakfast cafes).",
    cuisineNote: (c) => c && c !== "any"
      ? `Cuisine preference: ${c} (all 3 breakfast options must match this cuisine)`
      : "Cuisine preference: none (pick 3 breakfast spots across different styles — e.g. South Indian, continental cafe, local darshini).",
    step4:       "4. Recommend exactly 3 mid-morning spots to wrap up — juice bars, filter coffee places, or light bakeries.",
  },
  brunch: {
    label:       "Brunch",
    planLine:    "Plan format: A relaxed brunch, then an activity, then a cafe stop in the afternoon.",
    step2:       "2. Recommend exactly 3 real brunch spots in the midpoint area (places that serve late-morning meals — cafes with brunch menus, all-day breakfast spots, or upscale dine-ins open before noon).",
    cuisineNote: (c) => c && c !== "any"
      ? `Cuisine preference: ${c} (all 3 brunch options must match this cuisine)`
      : "Cuisine preference: none (pick 3 brunch spots with variety — e.g. a cafe, a South Indian joint, a continental option).",
    step4:       "4. Recommend exactly 3 afternoon cafe or dessert spots — places for coffee, smoothies, or a light sweet after brunch.",
  },
  lunch: {
    label:       "Lunch",
    planLine:    "Standard plan format: Lunch, then activities, then dessert or coffee.",
    step2:       "2. Recommend exactly 3 specific real restaurants for lunch in the midpoint area.",
    cuisineNote: (c) => c && c !== "any"
      ? `Cuisine preference: ${c} (all 3 lunch options must match this cuisine)`
      : "Cuisine preference: none (pick 3 restaurants across different cuisines).",
    step4:       "4. Recommend exactly 3 dessert or coffee spots near the midpoint. Offer variety — e.g. a cafe, a sweet shop, and an ice cream or juice spot.",
  },
  cafe: {
    label:       "Afternoon Eats",
    planLine:    "Plan format: A light late-afternoon meeting at a cafe or casual spot, then an activity, then transition to an early dinner nearby.",
    step2:       "2. Recommend exactly 3 cafes or light-dining spots suitable for a late afternoon meeting in the midpoint area (cafes, patisseries, sandwich spots, or places with snack menus — not full heavy-meal restaurants).",
    cuisineNote: (c) => c && c !== "any"
      ? `Cuisine preference: ${c} (all 3 cafe options must match this cuisine)`
      : "Cuisine preference: none (pick 3 light cafe or snack spots — e.g. a specialty coffee cafe, a bakery-cafe, a juice and snack bar).",
    step4:       "4. Recommend exactly 3 early dinner or substantial evening meal spots nearby to end the day — restaurants open by 7 PM.",
  },
  dinner: {
    label:       "Dinner",
    planLine:    "Plan format: Dinner together, then an evening activity or a post-dinner walk, then a dessert or nightcap spot.",
    step2:       "2. Recommend exactly 3 real dinner restaurants in the midpoint area (places open in the evening with full dinner menus — not cafes or breakfast spots).",
    cuisineNote: (c) => c && c !== "any"
      ? `Cuisine preference: ${c} (all 3 dinner options must match this cuisine)`
      : "Cuisine preference: none (pick 3 dinner restaurants across different cuisines — e.g. a casual local spot, a mid-range restaurant, and a nicer option).",
    step4:       "4. Recommend exactly 3 post-dinner dessert or nightcap spots — ice cream parlours, dessert cafes, or rooftop bars open late.",
  },
};

function formatTime(t) {
  if (!t) return "12:00 PM";
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function buildSurprisePrompt(locA, locB, meetTime, day) {
  const meal = MEAL_META[getMealType(meetTime)];
  const timeLine = meetTime
    ? "Planned meet time: " + formatTime(meetTime)
    : "Planned meet time: 12:00 PM";
  const dayLine = day
    ? "Day: " + day + ". " + (DAY_CONTEXT[day] ?? "")
    : "Day: Saturday. " + DAY_CONTEXT.Saturday;

  const comboSchema = {
    title: "string",
    vibe_note: "string",
    midpoint: "string",
    restaurant: { name: "string", cuisine: "string", address: "string", approx_cost: "string", why: "string" },
    activity: { name: "string", type: "string", address: "string", why: "string" },
    dessert: { name: "string", type: "string", address: "string", why: "string" },
    transit: {
      person_a: { auto: "string", metro: "string", bus: "string" },
      person_b: { auto: "string", metro: "string", bus: "string" },
      meet_time_tip: "string",
    },
  };

  return [
    "You are a decisive Bengaluru weekend planner. You make all decisions — the user makes none.",
    "You have memorised the full Namma Metro network, all BMTC bus routes, and current auto/cab fares.",
    "",
    "Namma Metro network:",
    "  PURPLE LINE (East-West): Whitefield (Kadugodi) <-> Challaghatta.",
    "    Key stations: Whitefield, Tin Factory, Indiranagar, Trinity, MG Road, Cubbon Park, Majestic/Kempegowda [INTERCHANGE Green], Mysuru Road, Challaghatta.",
    "  GREEN LINE (North-South): Nagasandra <-> Silk Institute.",
    "    Key stations: Nagasandra, Yeshwantpur, Majestic/Kempegowda [INTERCHANGE Purple], Chickpete, Lalbagh, South End Circle, Jayanagar, JP Nagar, Banashankari, Gottigere, Silk Institute.",
    "    RV Road: INTERCHANGE with Yellow Line.",
    "  YELLOW LINE: RV Road [INTERCHANGE Green] -> Jayadeva Hospital -> Hebbagodi -> Hosa Road -> Electronic City.",
    "    Electronic City HAS its own metro station. Do NOT say 'no metro nearby' for Electronic City.",
    "",
    "Two friends want to meet on a weekend in Bengaluru. They have chosen 'Surprise Me' — make every decision for them.",
    "Person A is travelling from: " + locA,
    "Person B is travelling from: " + locB,
    timeLine,
    dayLine,
    "",
    meal.planLine,
    "",
    "Generate exactly 3 complete, opinionated day plans. Each must feel distinct:",
    "  Combo 1: relaxed / slow-paced",
    "  Combo 2: energetic / social (lively area, activity with movement)",
    "  Combo 3: cultural / exploratory (heritage or art area, browsing or market)",
    "",
    "For each combo:",
    "- title: a short evocative name (e.g. 'The Slow Sunday', 'City Explorers')",
    "- vibe_note: one punchy sentence describing the feel of the whole day",
    "- midpoint: the specific neighbourhood",
    `- restaurant: one specific real ${meal.label.toLowerCase()} spot — name, cuisine, address, approx cost per person, why it fits this combo. Must be appropriate for ${meal.label.toLowerCase()} (${getMealType(meetTime) === "cafe" ? "light snacks or cafe food, not a full restaurant meal" : getMealType(meetTime) === "dinner" ? "open for dinner with a full evening menu" : getMealType(meetTime) === "breakfast" ? "serving breakfast until at least 10 AM" : getMealType(meetTime) === "brunch" ? "serving late-morning brunch menus" : "open for lunch with a full menu"}).`,
    "- activity: one specific activity — name, type, address, why it fits this combo",
    "- dessert: one specific dessert or coffee spot — name, type, address, why it fits",
    "- transit: step-by-step directions for BOTH people across auto, metro, and bus modes.",
    "  Use exact station names, line colours, bus numbers. Give rupee fare ranges and travel times.",
    "  Auto: mention Ola/Uber/Rapido, give fare range and time.",
    "  Metro: use exact station names and interchanges. Include fare and total time.",
    "  Bus: give actual BMTC bus number(s), boarding and alighting stops, fare and time.",
    "  Include what time each person should leave to arrive by the meet time.",
    "- meet_time_tip: one short tip about timing or arrival for this plan",
    "",
    "Rules:",
    "- All 3 combos must use different midpoint neighbourhoods.",
    "- Only recommend real, currently operating places in Bengaluru.",
    "- Do not use: might, consider, depending on, you could, it depends.",
    "- Make the decision. State it directly.",
    "- Keep name, address, cuisine, approx_cost, and type fields short (1 line).",
    "- For every 'why' field in restaurant, activity, and dessert, write 2-3 sentences.",
    "  Mention what makes it special, what locals love (name a signature dish or experience),",
    "  and the atmosphere. Be vivid and specific — not 'great food' but 'the ghee roast here is",
    "  one of the best in the city and the open kitchen adds to the energy.'",
    "",
    "Output ONLY a raw JSON object. No markdown, no backticks, no explanation.",
    JSON.stringify({ combos: [comboSchema, comboSchema, comboSchema] }),
  ].join("\n");
}

export function buildPrompt(locA, locB, vibe, cuisine, meetTime, activityTheme, forceMidpoint, day) {
  const meal = MEAL_META[getMealType(meetTime)];
  const cuisineLine = meal.cuisineNote(cuisine);
  const dayLine = day
    ? "Day: " + day + ". " + (DAY_CONTEXT[day] ?? "")
    : "Day: Saturday. " + DAY_CONTEXT.Saturday;

  const isOutdoorsy = vibe === "outdoorsy and active";
  const isIndoors   = vibe === "chill indoors";
  const hasTheme = activityTheme && activityTheme !== "any";
  const activityLine = isOutdoorsy
    ? hasTheme
      ? "Activity theme: " + activityTheme + " (all 3 activity options must match this theme)"
      : "Activity theme: open — offer 3 varied outdoor activities across different categories"
    : isIndoors
    ? hasTheme
      ? "Indoor activity theme: " + activityTheme + " (all 3 activity options must be indoor venues matching this theme)"
      : "Vibe: chill indoors — all 3 activities must be indoor venues (pubs, bars, galleries, live music, dancing, gaming cafes, comedy clubs, etc.)"
    : null;

  const timeLine = meetTime
    ? "Planned meet time: " + formatTime(meetTime)
    : "Planned meet time: 12:00 PM";

  const midpointInstruction = forceMidpoint
    ? [
        "1. The midpoint neighbourhood is FIXED: " + forceMidpoint + ".",
        "   Do not suggest a different area. Build the entire plan around this neighbourhood.",
        "   Set midpoint_options to an empty array [].",
      ]
    : [
        "1. Pick the 3 best midpoint neighbourhoods for these two people to meet.",
        "   Rank them: #1 is your top recommendation.",
        "   Factor in weekend traffic, walkability, and what is genuinely good there.",
        "   Do not just pick geographic centers.",
        "   Return all 3 in midpoint_options with a reason for each.",
        "   Build the full plan (restaurants, activities, dessert, transit) for the #1 midpoint only.",
        "   Set midpoint to the #1 option's area name.",
      ];

  return [
    "You are a hyper-local Bengaluru weekend planner and transit expert.",
    "You have memorised the full Namma Metro network, all BMTC bus routes, and current auto/cab fares.",
    "",
    "Namma Metro network (memorise every station and interchange):",
    "  PURPLE LINE (East-West): Whitefield (Kadugodi) <-> Challaghatta.",
    "    Stations include: Whitefield, Mahadevapura, Tin Factory, Indiranagar, Trinity, MG Road, Cubbon Park, Vidhana Soudha, Majestic/Kempegowda [INTERCHANGE with Green], Mysuru Road, Challaghatta.",
    "  GREEN LINE (North-South): Nagasandra <-> Silk Institute.",
    "    Stations include: Nagasandra, Yeshwantpur, Majestic/Kempegowda [INTERCHANGE with Purple], Chickpete, City Railway Station, Lalbagh, South End Circle, Jayanagar, JP Nagar, Banashankari, Gottigere, Silk Institute.",
    "    RV Road station is on the Green Line and is the INTERCHANGE point with the Yellow Line.",
    "  YELLOW LINE (Reach 6, Phase 2 — OPERATIONAL): RV Road <-> Bommasandra.",
    "    Stations in order: RV Road [INTERCHANGE with Green Line], Jayadeva Hospital, Hebbagodi, Hosa Road, Electronic City.",
    "    Electronic City has its OWN metro station on the Yellow Line. Do NOT say 'no metro nearby' for Electronic City.",
    "    To travel from Electronic City to Jayanagar: Yellow Line from Electronic City to RV Road, then Green Line from RV Road to Jayanagar. This is a single interchange journey.",
    "  KEY INTERCHANGES:",
    "    Majestic/Kempegowda: Purple <-> Green",
    "    RV Road: Green <-> Yellow",
    "",
    "Two friends want to meet on a weekend in Bengaluru.",
    "Person A is travelling from: " + locA,
    "Person B is travelling from: " + locB,
    "Vibe for the day: " + vibe,
    cuisineLine,
    activityLine ?? "",
    timeLine,
    dayLine,
    meal.planLine,
    "",
    "Your tasks:",
    ...midpointInstruction,
    meal.step2,
    "   Each must currently be operating in Bengaluru.",
    "   Offer variety in price range and style across the 3 options.",
    "3. Recommend exactly 3 specific activities near the midpoint.",
    isOutdoorsy
      ? "   These are outdoor / experiential activities. Vary them — different types, not 3 versions of the same thing."
      : isIndoors
      ? "   These must ALL be indoor venues — pubs, bars, live music venues, art galleries, dance floors, gaming cafes, comedy clubs, bowling alleys, etc. No outdoor activities."
      : "   Suggest one walk or activity, one hangout spot, and one browsing/exploration option.",
    hasTheme
      ? "   All 3 activities must match the theme: " + activityTheme + ". Be specific — name real venues, stalls, or spots."
      : isIndoors
      ? "   Cover 3 different types of indoor venues so the friends have variety."
      : "   Cover different categories so the friends can choose what appeals to them.",
    "   For each: give the specific venue name, address, and why it fits.",
    meal.step4,
    "5. Give step-by-step transit directions for BOTH people across ALL THREE modes.",
    "   Be as specific as Google Maps. Use exact station names, line colours, bus numbers.",
    "",
    "   AUTO/CAB mode (for each person):",
    "   - Mention Ola, Uber, or Rapido by name.",
    "   - Give a specific rupee fare range (e.g. Rs 180-220) and travel time in minutes.",
    "   - Note surge pricing likelihood based on the day context above.",
    "",
    "   METRO mode (for each person):",
    "   - Use the metro network reference above. Never guess — the stations are listed.",
    "   - State the exact boarding station name and line colour.",
    "   - If the journey needs an interchange, write it as: 'Take [Colour] Line from [Station A] to [Interchange Station], switch to [Colour] Line, get off at [Destination Station].'",
    "   - Always check the interchange table above before saying 'No metro nearby'.",
    "   - Only say 'No metro nearby' if the origin is genuinely more than 3km from any listed station.",
    "   - Include metro fare (e.g. Rs 30-60) and total journey time including interchange wait (~5 min).",
    "",
    "   BUS mode (for each person):",
    "   - Give the actual BMTC bus number(s) (e.g. 356E, 201, G5).",
    "   - Name the boarding stop and the alighting stop.",
    "   - Give approximate fare (e.g. Rs 15-25) and journey time.",
    "   - If bus is impractical (>90 min or no direct route), say so and recommend auto instead.",
    "",
    "   For all modes: state what time each person should leave to arrive by the meet time.",
    "6. Give one concrete backup restaurant if the top pick is closed or crowded.",
    "",
    "Rules:",
    "- Only recommend real, currently operating places in Bengaluru.",
    "- Do not use: might, consider, depending on, you could, it depends.",
    "- Make the decision. State it directly.",
    "- Keep name, address, cuisine, approx_cost, and type fields short (1 line).",
    "- For every 'why' field, write 2-3 sentences. Include: what makes this place/activity special,",
    "  what regulars or locals love about it (mention a signature dish, item, or experience by name),",
    "  and the specific atmosphere or feeling — e.g. 'The benne masala dosa here is legendary and",
    "  the morning chaos is half the fun.' Be vivid and specific, not generic.",
    "- For activity 'why' fields: describe what the experience actually feels like, what to look out for,",
    "  and why it works especially well for two friends catching up.",
    "- For dessert 'why' fields: name what regulars order, describe the vibe (cosy, buzzy, etc.),",
    "  and give one specific reason it's the right way to end this particular day.",
    "",
    "Output ONLY a raw JSON object.",
    "No markdown. No backticks. No explanation before or after the JSON.",
    JSON.stringify({
      midpoint: "string",
      midpoint_reason: "string",
      midpoint_options: [
        { area: "string", reason: "string" },
        { area: "string", reason: "string" },
        { area: "string", reason: "string" },
      ],
      meet_time: "string",
      lunch_options: [
        { name: "string", cuisine: "string", address: "string", why: "string", approx_cost: "string" },
        { name: "string", cuisine: "string", address: "string", why: "string", approx_cost: "string" },
        { name: "string", cuisine: "string", address: "string", why: "string", approx_cost: "string" },
      ],
      activity_options: [
        { name: "string", type: "string", address: "string", why: "string" },
        { name: "string", type: "string", address: "string", why: "string" },
        { name: "string", type: "string", address: "string", why: "string" },
      ],
      dessert_options: [
        { name: "string", type: "string", specialty: "string", address: "string", why: "string" },
        { name: "string", type: "string", specialty: "string", address: "string", why: "string" },
        { name: "string", type: "string", specialty: "string", address: "string", why: "string" },
      ],
      transit: {
        person_a: { auto: "string", metro: "string", bus: "string" },
        person_b: { auto: "string", metro: "string", bus: "string" },
        meet_time_tip: "string",
      },
      backup_note: "string",
    }),
  ].join("\n");
}
