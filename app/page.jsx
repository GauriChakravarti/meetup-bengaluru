"use client";
import { useState, useEffect, useRef } from "react";
import "./globals.css";

/* ── Constants ───────────────────────────────────── */
const NEIGHBOURHOODS = [
  "Indiranagar", "Koramangala", "HSR Layout", "Bellandur", "Whitefield",
  "Electronic City", "Jayanagar", "JP Nagar", "Banashankari", "Rajajinagar",
  "Malleswaram", "Yelahanka", "Hebbal", "Marathahalli", "Sarjapur",
  "BTM Layout", "Basavanagudi", "RT Nagar", "Vijayanagar", "Domlur",
  "Frazer Town", "Shivajinagar", "MG Road", "Cunningham Road", "Lavelle Road",
  "Richmond Town", "Cox Town", "Benson Town", "Sadashivanagar",
  "Hennur", "Horamavu", "Kalyan Nagar", "HRBR Layout", "Kammanahalli",
  "Ramamurthy Nagar", "KR Puram", "Mahadevapura", "Kadugodi",
  "Varthur", "Brookefield", "ITPL", "Kundalahalli",
  "Nagarbhavi", "Yeshwantpur", "Seshadripuram", "Gandhinagar",
  "Majestic", "City Railway Station", "Jayamahal", "Mathikere",
  "Jakkur", "Thanisandra", "Kogilu",
  "Bannerghatta Road", "Hulimavu", "Arekere", "Gottigere",
  "Kanakapura Road", "Uttarahalli",
  "Electronic City Phase 1", "Electronic City Phase 2", "Hebbagodi",
  "Hosa Road", "Sarjapur Road", "Haralur", "Kasavanahalli",
  "Ambalipura", "Kaikondrahalli", "Silk Board", "Bommanahalli", "Kudlu Gate",
  "Jayadeva Hospital", "BTM 1st Stage", "BTM 2nd Stage",
  "Wilson Garden", "Lalbagh", "Jayanagar 4th Block", "Jayanagar 9th Block",
  "Kumaraswamy Layout", "JP Nagar Phase 1", "JP Nagar Phase 7",
  "Padmanabhanagar", "Rajarajeshwari Nagar", "Mysuru Road",
  "Kengeri", "Vijayanagar 4th Stage", "Hampinagar", "Dasarahalli",
];

const VIBES = [
  { id: "chill indoors",       label: "Chill Indoors" },
  { id: "foodie crawl",        label: "Foodie Crawl" },
  { id: "outdoorsy and active",label: "Outdoorsy" },
  { id: "surprise us",         label: "Surprise Me" },
];

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

const CUISINES = [
  { id: "any",              label: "Any" },
  { id: "South Indian",     label: "South Indian" },
  { id: "North Indian",     label: "North Indian" },
  { id: "Chinese / Asian",  label: "Chinese / Asian" },
  { id: "Continental",      label: "Continental" },
  { id: "Cafe / Brunch",    label: "Cafe / Brunch" },
  { id: "Biryani / Mughlai",label: "Biryani" },
];

const ACTIVITY_THEMES = [
  { id: "any",            label: "Any" },
  { id: "Parks & Nature", label: "Parks & Nature" },
  { id: "Book Hunting",   label: "Book Hunting" },
  { id: "Shopping",       label: "Shopping" },
  { id: "Fairs & Markets",label: "Fairs & Markets" },
  { id: "Heritage Walk",  label: "Heritage Walk" },
  { id: "Street Food",    label: "Street Food" },
];

const INDOOR_THEMES = [
  { id: "any",           label: "Any" },
  { id: "Pubs & Bars",   label: "Pubs & Bars" },
  { id: "Live Music",    label: "Live Music" },
  { id: "Art Galleries", label: "Art Galleries" },
  { id: "Dancing",       label: "Dancing" },
  { id: "Gaming Cafes",  label: "Gaming Cafes" },
  { id: "Comedy Shows",  label: "Comedy Shows" },
];

const DESSERT_TYPES = [
  { id: "any",                    label: "Any" },
  { id: "Cafe",                   label: "Cafe" },
  { id: "Bakery",                 label: "Bakery" },
  { id: "Ice Cream / Gelato",     label: "Ice Cream" },
  { id: "Mithai / Indian Sweets", label: "Mithai" },
  { id: "Juice Bar",              label: "Juice Bar" },
  { id: "Bubble Tea",             label: "Bubble Tea" },
];

const TRANSPORT_MODES = [
  { id: "auto",  label: "Auto / Cab", icon: "🛺" },
  { id: "metro", label: "Metro",      icon: "🚇" },
  { id: "bus",   label: "Bus",        icon: "🚌" },
];

const LOADING_LINES = [
  "Scouting the best midpoint…",
  "Checking the vibes across the city…",
  "Asking the auto drivers…",
  "Almost there, finding the good stuff…",
];

/* ── Helpers ─────────────────────────────────────── */
function esc(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function safe(v) {
  return v && typeof v === "string" && v.trim() ? v.trim() : "N/A";
}

function mapsLink(name, address) {
  const q = encodeURIComponent(`${name ?? ""} ${address ?? ""} Bengaluru`);
  return `https://maps.google.com/?q=${q}`;
}

function getMealType(meetTime) {
  if (!meetTime) return "lunch";
  const [h, m] = meetTime.split(":").map(Number);
  const mins = h * 60 + (m || 0);
  if (mins < 7 * 60)  return "lunch";
  if (mins < 10 * 60) return "breakfast";
  if (mins < 12 * 60) return "brunch";
  if (mins < 16 * 60) return "lunch";
  if (mins < 19 * 60) return "cafe";
  return "dinner";
}

const MEAL_LABEL = {
  breakfast: { food: "Breakfast Options", after: "Mid-Morning Stop" },
  brunch:    { food: "Brunch Options",    after: "Afternoon Cafe" },
  lunch:     { food: "Lunch Options",     after: "End the Day" },
  cafe:      { food: "Afternoon Eats",    after: "Dinner Options" },
  dinner:    { food: "Dinner Options",    after: "After Dinner" },
};

/* ── LocationSearch component ────────────────────── */
function LocationSearch({ id, label, value, onChange, placeholder }) {
  const [query, setQuery]   = useState(value);
  const [open, setOpen]     = useState(false);
  const wrapRef             = useRef(null);

  const filtered = query.trim().length === 0
    ? NEIGHBOURHOODS.slice(0, 8)
    : NEIGHBOURHOODS.filter((n) => n.toLowerCase().includes(query.toLowerCase())).slice(0, 10);

  useEffect(() => { setQuery(value); }, [value]);

  useEffect(() => {
    function onOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        if (!NEIGHBOURHOODS.includes(query)) setQuery(value);
      }
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [query, value]);

  function select(name) { setQuery(name); onChange(name); setOpen(false); }

  return (
    <div className="loc-field" ref={wrapRef}>
      <label className="loc-label" htmlFor={id}>{label}</label>
      <input
        id={id} type="text" className="loc-input"
        value={query}
        onChange={(e) => { setQuery(e.target.value); onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        maxLength={80} autoComplete="off"
      />
      {open && filtered.length > 0 && (
        <ul className="loc-dropdown" role="listbox">
          {filtered.map((n) => (
            <li key={n} role="option"
              className={`loc-option ${n === value ? "selected" : ""}`}
              onMouseDown={() => select(n)}>
              {n}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ── ProviderBadge ───────────────────────────────── */
function ProviderBadge({ provider, cached }) {
  if (!provider && !cached) return null;
  if (cached || provider === "cache")
    return <span className="provider-badge cache">From saved plan</span>;
  if (provider?.toLowerCase().includes("groq"))
    return <span className="provider-badge groq">{esc(provider)}</span>;
  return <span className="provider-badge gemini">{esc(provider)}</span>;
}

/* ── SurpriseResults ─────────────────────────────── */
function SurpriseResults({ combos, activeIdx, setActiveIdx, transitMode, setTransitMode, onRegenerate, loading, provider, cached, meetTime, locA, locB }) {
  const mealLabel = MEAL_LABEL[getMealType(meetTime)];
  const combo = combos[activeIdx];
  if (!combo) return null;

  return (
    <div className="results">
      <ProviderBadge provider={provider} cached={cached} />

      <div className="surprise-header">
        <div className="surprise-title-row">
          <h2 className="surprise-title">{esc(safe(combo.title))}</h2>
        </div>
        <p className="surprise-vibe">{esc(safe(combo.vibe_note))}</p>
        <div className="surprise-combo-row">
          {combos.map((_, i) => (
            <button key={i} type="button"
              className={`surprise-dot ${activeIdx === i ? "active" : ""}`}
              onClick={() => setActiveIdx(i)} aria-label={`Plan ${i + 1}`} />
          ))}
          <button type="button" className="surprise-shuffle-btn"
            onClick={() => setActiveIdx((activeIdx + 1) % combos.length)}>
            Shuffle ↻
          </button>
        </div>
      </div>

      <div className="surprise-area">
        <span className="surprise-area-label">Meeting in</span>
        <span className="surprise-area-name">{esc(safe(combo.midpoint))}</span>
      </div>

      <div className="surprise-steps">
        <div className="surprise-step">
          <span className="step-icon">🍽️</span>
          <div className="step-body">
            <span className="step-label">{mealLabel.food}</span>
            <a className="detail-name" href={mapsLink(combo.restaurant?.name, combo.restaurant?.address)} target="_blank" rel="noopener noreferrer">
              {esc(safe(combo.restaurant?.name))}
            </a>
            <p className="detail-address">{esc(safe(combo.restaurant?.address))}</p>
            <p className="detail-meta">{esc(safe(combo.restaurant?.cuisine))} · {esc(safe(combo.restaurant?.approx_cost))}</p>
            <p className="detail-why">{esc(safe(combo.restaurant?.why))}</p>
          </div>
        </div>
        <div className="surprise-step">
          <span className="step-icon">🎯</span>
          <div className="step-body">
            <span className="step-label">Then</span>
            <a className="detail-name" href={mapsLink(combo.activity?.name, combo.activity?.address)} target="_blank" rel="noopener noreferrer">
              {esc(safe(combo.activity?.name))}
            </a>
            <p className="detail-address">{esc(safe(combo.activity?.address))}</p>
            {combo.activity?.type && combo.activity.type !== "N/A" && (
              <p className="detail-meta">{esc(safe(combo.activity?.type))}</p>
            )}
            <p className="detail-why">{esc(safe(combo.activity?.why))}</p>
          </div>
        </div>
        <div className="surprise-step">
          <span className="step-icon">☕</span>
          <div className="step-body">
            <span className="step-label">{mealLabel.after}</span>
            <a className="detail-name" href={mapsLink(combo.dessert?.name, combo.dessert?.address)} target="_blank" rel="noopener noreferrer">
              {esc(safe(combo.dessert?.name))}
            </a>
            <p className="detail-address">{esc(safe(combo.dessert?.address))}</p>
            {combo.dessert?.type && combo.dessert.type !== "N/A" && (
              <p className="detail-meta">{esc(safe(combo.dessert?.type))}</p>
            )}
            <p className="detail-why">{esc(safe(combo.dessert?.why))}</p>
          </div>
        </div>
      </div>

      <div className="transit-card">
        <div className="transit-header">
          <span className="transit-title">Getting there</span>
          <div className="transit-mode-toggle">
            {TRANSPORT_MODES.map((m) => (
              <button key={m.id} type="button"
                className={`transit-mode-btn ${transitMode === m.id ? "active" : ""}`}
                onClick={() => setTransitMode(m.id)}>
                <span>{m.icon}</span><span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="transit-row">
          <span className="transit-who">{esc(safe(locA))}</span>
          <span className="transit-how">{esc(safe(combo.transit?.person_a?.[transitMode]))}</span>
        </div>
        <div className="transit-row">
          <span className="transit-who">{esc(safe(locB))}</span>
          <span className="transit-how">{esc(safe(combo.transit?.person_b?.[transitMode]))}</span>
        </div>
        {combo.transit?.meet_time_tip && combo.transit.meet_time_tip !== "N/A" && (
          <div className="timing-row">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
            {esc(combo.transit.meet_time_tip)}
          </div>
        )}
      </div>

      <button className="regen-btn" onClick={onRegenerate} disabled={loading}>
        {loading ? "Regenerating…" : "↺ Generate 3 new plans"}
      </button>
    </div>
  );
}

/* ── Main component ──────────────────────────────── */
export default function Home() {
  const [locA, setLocA]                 = useState("");
  const [locB, setLocB]                 = useState("");
  const [vibe, setVibe]                 = useState("chill indoors");
  const [cuisine, setCuisine]           = useState("any");
  const [meetTime, setMeetTime]         = useState("12:00");
  const [activityTheme, setActivityTheme] = useState("any");
  const [day, setDay]                   = useState("Saturday");
  const [dessertType, setDessertType]   = useState("any");
  const [selectedLunch, setSelectedLunch]     = useState(0);
  const [selectedActivity, setSelectedActivity] = useState(0);
  const [selectedDessert, setSelectedDessert]   = useState(0);
  const [dessertLoading, setDessertLoading]     = useState(false);
  const [transitMode, setTransitMode]   = useState("auto");
  const [loading, setLoading]           = useState(false);
  const [plan, setPlan]                 = useState(null);
  const [cached, setCached]             = useState(false);
  const [provider, setProvider]         = useState(null);
  const [error, setError]               = useState("");
  const [retryAfter, setRetryAfter]     = useState(0);
  const [mounted, setMounted]           = useState(false);
  const [loadingText, setLoadingText]   = useState(LOADING_LINES[0]);
  const [midpointOptions, setMidpointOptions]   = useState([]);
  const [activeMidpointIdx, setActiveMidpointIdx] = useState(0);
  const [midpointLoading, setMidpointLoading]   = useState(false);
  const [midpointError, setMidpointError]       = useState("");
  const [surpriseCombos, setSurpriseCombos]     = useState([]);
  const [activeSurpriseIdx, setActiveSurpriseIdx] = useState(0);
  const [formExpanded, setFormExpanded]         = useState(true);

  const midpointPlansCache = useRef(new Map());
  const countdownRef       = useRef(null);
  const loadingIntervalRef = useRef(null);
  const belowFoldRef       = useRef(null);

  /* Hydration guard + localStorage read */
  useEffect(() => {
    setMounted(true);
    try {
      const saved = JSON.parse(localStorage.getItem("meetup_inputs") ?? "{}");
      if (saved.locA) setLocA(saved.locA);
      if (saved.locB) setLocB(saved.locB);
      if (saved.vibe) setVibe(saved.vibe);
      if (saved.cuisine && saved.vibe === "foodie crawl") setCuisine(saved.cuisine);
      if (saved.meetTime) setMeetTime(saved.meetTime);
      if (saved.activityTheme && (saved.vibe === "outdoorsy and active" || saved.vibe === "chill indoors"))
        setActivityTheme(saved.activityTheme);
      if (saved.day) setDay(saved.day);
    } catch {}
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem("meetup_inputs", JSON.stringify({ locA, locB, vibe, cuisine, meetTime, activityTheme, day }));
    } catch {}
  }, [locA, locB, vibe, cuisine, meetTime, activityTheme, day, mounted]);

  /* Countdown for rate limit */
  useEffect(() => {
    if (retryAfter <= 0) return;
    countdownRef.current = setInterval(() => {
      setRetryAfter((n) => {
        if (n <= 1) { clearInterval(countdownRef.current); return 0; }
        return n - 1;
      });
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, [retryAfter]);

  async function generate(regenerate = false) {
    if (loading || retryAfter > 0) return;
    setLoading(true);
    setError("");
    setPlan(null);
    setSelectedLunch(0); setSelectedActivity(0); setSelectedDessert(0);
    setDessertType("any");
    setMidpointOptions([]); setActiveMidpointIdx(0);
    midpointPlansCache.current.clear();
    setSurpriseCombos([]); setActiveSurpriseIdx(0);

    let lineIdx = 0;
    setLoadingText(LOADING_LINES[0]);
    loadingIntervalRef.current = setInterval(() => {
      lineIdx = (lineIdx + 1) % LOADING_LINES.length;
      setLoadingText(LOADING_LINES[lineIdx]);
    }, 2200);

    try {
      const res  = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locA, locB, vibe, cuisine, meetTime, activityTheme, dessertType, regenerate, day }),
      });
      const data = await res.json();

      if (res.status === 429) {
        setRetryAfter(data.retryAfter ?? 60);
        setError(data.message ?? "Too many plans. Please wait.");
        return;
      }
      if (!res.ok) {
        setError(data.message ?? "Something went wrong. Try again.");
        return;
      }

      setPlan(data.plan);
      setCached(data.cached === true);
      setProvider(data.provider ?? null);
      setFormExpanded(false);
      setTimeout(() => belowFoldRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);

      if (Array.isArray(data.plan?.combos) && data.plan.combos.length > 0) {
        const parsed = data.plan.combos.map((c) => {
          if (typeof c === "string") { try { return JSON.parse(c); } catch { return {}; } }
          return c;
        });
        setSurpriseCombos(parsed);
        setActiveSurpriseIdx(0);
      }

      const opts = Array.isArray(data.plan?.midpoint_options) ? data.plan.midpoint_options : [];
      setMidpointOptions(opts);
      if (opts.length > 0) {
        midpointPlansCache.current.set(data.plan.midpoint, data.plan);
        // Auto-select whichever tab matches the plan's actual midpoint
        const matchIdx = opts.findIndex(o => o.area === data.plan.midpoint);
        setActiveMidpointIdx(matchIdx >= 0 ? matchIdx : 0);
      }

    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
      clearInterval(loadingIntervalRef.current);
    }
  }

  async function switchMidpoint(idx) {
    if (idx === activeMidpointIdx || midpointLoading) return;
    const area = midpointOptions[idx]?.area;
    if (!area) return;
    const prevIdx = activeMidpointIdx;
    setActiveMidpointIdx(idx);
    setMidpointError("");
    setSelectedLunch(0); setSelectedActivity(0); setSelectedDessert(0); setDessertType("any");

    const hit = midpointPlansCache.current.get(area);
    if (hit) { setPlan(hit); setProvider("cache"); setCached(true); return; }

    setMidpointLoading(true);
    try {
      const res  = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locA, locB, vibe, cuisine, meetTime, activityTheme, forceMidpoint: area, day }),
      });
      const data = await res.json();
      if (res.ok && data.plan) {
        midpointPlansCache.current.set(area, data.plan);
        setPlan(data.plan);
        setProvider(data.provider ?? null);
        setCached(data.cached === true);
      } else {
        setActiveMidpointIdx(prevIdx);
        setMidpointError(data?.message || "Couldn't load this midpoint. Try again.");
      }
    } catch {
      setActiveMidpointIdx(prevIdx);
      setMidpointError("Network error loading this midpoint.");
    }
    finally { setMidpointLoading(false); }
  }

  async function changeDessertType(type) {
    if (type === dessertType || dessertLoading) return;
    setDessertType(type);
    setSelectedDessert(0);
    if (type === "any") return;
    setDessertLoading(true);
    try {
      const res  = await fetch("/api/desserts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ midpoint: plan?.midpoint, dessertType: type }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.options))
        setPlan((prev) => ({ ...prev, dessert_options: data.options }));
    } catch {}
    finally { setDessertLoading(false); }
  }

  function reset() {
    setPlan(null); setProvider(null); setCached(false); setError("");
    setRetryAfter(0); setSurpriseCombos([]); setMidpointOptions([]);
    setActiveMidpointIdx(0); setDessertType("any");
    setSelectedLunch(0); setSelectedActivity(0); setSelectedDessert(0);
  }

  const isLoading     = loading;
  const isSurprise    = surpriseCombos.length > 0;
  const showResults   = !!plan && !loading;
  const buttonLabel   = retryAfter > 0 ? `Wait ${retryAfter}s` : "Plan our day";
  const btnDisabled   = loading || retryAfter > 0 || !locA.trim() || !locB.trim();

  const lunchOptions   = Array.isArray(plan?.lunch_options)    ? plan.lunch_options    : [];
  const activityOptions= Array.isArray(plan?.activity_options) ? plan.activity_options : [];
  const dessertOptions = Array.isArray(plan?.dessert_options)  ? plan.dessert_options  : [];
  const activeLunch    = lunchOptions[selectedLunch]    ?? null;
  const activeActivity = activityOptions[selectedActivity] ?? null;
  const activeDessert  = dessertOptions[selectedDessert]   ?? null;
  const mealLabel      = MEAL_LABEL[getMealType(meetTime)];

  /* ── Render ──────────────────────────────────────── */
  return (
    <main className="wrapper">

      {/* ════ FORM ════════════════════════════════════ */}
      {!isLoading && (
        <>
          {/* Header — hidden once results are loaded */}
          {!showResults && (
            <header className="header">
              <span className="wordmark">meetup. bengaluru</span>
              <h1 className="headline">Stop coordinating. <em>Start meeting.</em></h1>
              <p className="subline">
                Tell us where you both are and what you&rsquo;re feeling — we&rsquo;ll find the perfect spot in the middle.
              </p>
            </header>
          )}

          {/* Compact summary bar (results mode, form collapsed) */}
          {showResults && !formExpanded && (
            <div className="form-summary">
              <span className="form-summary-loc">{locA}</span>
              <span className="form-summary-sep">→</span>
              <span className="form-summary-loc">{locB}</span>
              <span className="form-summary-sep">·</span>
              <span className="form-summary-tag">{VIBES.find(v => v.id === vibe)?.label ?? vibe}</span>
              <span className="form-summary-sep">·</span>
              <span>{meetTime} · {day}</span>
              <button className="form-summary-edit" onClick={() => setFormExpanded(true)}>Edit ↑</button>
            </div>
          )}

          {/* Full form — shown when no results yet, or expanded in results mode */}
          {(!showResults || formExpanded) && (
            <>
          {/* Locations */}
          <div className="form-section">
            <span className="section-label">Where are you both coming from?</span>
            <div className="locations-row">
              <LocationSearch id="locA" label="Person A" value={locA} onChange={setLocA} placeholder="e.g. Indiranagar" />
              <span className="divider-x" aria-hidden="true">→</span>
              <LocationSearch id="locB" label="Person B" value={locB} onChange={setLocB} placeholder="e.g. Electronic City" />
            </div>
          </div>

          {/* Vibe */}
          <div className="form-section">
            <span className="section-label">What&rsquo;s the vibe?</span>
            <div className="vibe-row">
              {VIBES.map((v) => (
                <button key={v.id} type="button"
                  className={`vibe-pill ${vibe === v.id ? "active" : ""}`}
                  onClick={() => {
                    setVibe(v.id);
                    if (v.id !== "foodie crawl") setCuisine("any");
                    if (v.id !== "outdoorsy and active" && v.id !== "chill indoors") setActivityTheme("any");
                  }}>
                  {v.label}
                </button>
              ))}
            </div>

            {vibe === "chill indoors" && (
              <div style={{ marginTop: "16px" }}>
                <span className="section-label" style={{ marginBottom: "10px" }}>Indoor vibe</span>
                <div className="filter-pills">
                  {INDOOR_THEMES.map((t) => (
                    <button key={t.id} type="button"
                      className={`filter-pill ${activityTheme === t.id ? "active" : ""}`}
                      onClick={() => setActivityTheme(t.id)}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {vibe === "outdoorsy and active" && (
              <div style={{ marginTop: "16px" }}>
                <span className="section-label" style={{ marginBottom: "10px" }}>Activity theme</span>
                <div className="filter-pills">
                  {ACTIVITY_THEMES.map((t) => (
                    <button key={t.id} type="button"
                      className={`filter-pill ${activityTheme === t.id ? "active" : ""}`}
                      onClick={() => setActivityTheme(t.id)}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {vibe === "foodie crawl" && (
              <div style={{ marginTop: "16px" }}>
                <span className="section-label" style={{ marginBottom: "10px" }}>Cuisine</span>
                <div className="filter-pills">
                  {CUISINES.map((c) => (
                    <button key={c.id} type="button"
                      className={`filter-pill ${cuisine === c.id ? "active" : ""}`}
                      onClick={() => setCuisine(c.id)}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Time + Day */}
          <div className="form-section">
            <div className="time-day-row">
              <div className="field-col">
                <label className="field-label" htmlFor="meetTime">Meet time</label>
                <input id="meetTime" type="time" className="time-input"
                  value={meetTime} onChange={(e) => setMeetTime(e.target.value)} />
              </div>
              <div className="field-col">
                <label className="field-label" htmlFor="meetDay">Day</label>
                <select id="meetDay" className="day-select" value={day} onChange={(e) => setDay(e.target.value)}>
                  {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="form-section" style={{ paddingTop: "0", paddingBottom: "0", border: "none", background: "transparent" }}>
            <button className="cta-btn" onClick={() => generate(false)} disabled={btnDisabled}>
              {loading ? "Planning…" : buttonLabel}
            </button>
            <div className={`error-msg ${error ? "visible" : ""}`} role="alert">{error}</div>
          </div>
            </>
          )}
        </>
      )}

      {/* ════ SEPARATOR / SCROLL ANCHOR ═══════════════ */}
      {!isLoading && (
        <div ref={belowFoldRef} style={{ borderTop: showResults ? "1px solid var(--line)" : "none", margin: showResults ? "20px 0" : "0" }} />
      )}

      {/* ════ LOADING ═════════════════════════════════ */}
      {isLoading && (
        <div className="loading-state" aria-live="polite">
          <div className="loading-dots">
            <span className="loading-dot" />
            <span className="loading-dot" />
            <span className="loading-dot" />
          </div>
          <p className="loading-text">{loadingText}</p>
        </div>
      )}

      {/* ════ SURPRISE RESULTS ════════════════════════ */}
      {showResults && isSurprise && (
        <SurpriseResults
          combos={surpriseCombos}
          activeIdx={activeSurpriseIdx}
          setActiveIdx={setActiveSurpriseIdx}
          transitMode={transitMode}
          setTransitMode={setTransitMode}
          onRegenerate={() => generate(true)}
          loading={loading}
          provider={provider}
          cached={cached}
          meetTime={meetTime}
          locA={locA}
          locB={locB}
        />
      )}

      {/* ════ REGULAR RESULTS ═════════════════════════ */}
      {showResults && !isSurprise && (
        <div className="results">
          <ProviderBadge provider={provider} cached={cached} />

          {/* Midpoint alternative tabs */}
          {midpointOptions.length > 1 && (
            <div className="midpoint-tabs-wrap">
              <div className="midpoint-tabs-label">Alternative meetup spots</div>
              <div className="midpoint-tabs">
                {midpointOptions.map((opt, i) => (
                  <button key={i} type="button"
                    className={`midpoint-tab ${activeMidpointIdx === i ? "active" : ""}`}
                    onClick={() => switchMidpoint(i)} disabled={midpointLoading}>
                    <span className="midpoint-tab-num">#{i + 1}</span>
                    <span className="midpoint-tab-area">{esc(safe(opt.area))}</span>
                  </button>
                ))}
              </div>
              {midpointOptions[activeMidpointIdx]?.reason && (
                <p className="midpoint-tab-reason">{esc(safe(midpointOptions[activeMidpointIdx].reason))}</p>
              )}
              {midpointError && (
                <p className="midpoint-tab-reason" style={{ color: "var(--accent)" }}>{midpointError}</p>
              )}
            </div>
          )}

          {/* Midpoint banner */}
          <div className="midpoint-banner">
            <span className="midpoint-badge">Midpoint</span>
            <div className="midpoint-area">
              {midpointLoading ? "Loading…" : esc(safe(plan.midpoint))}
            </div>
            {!midpointLoading && <p className="midpoint-reason">{esc(safe(plan.midpoint_reason))}</p>}
            {!midpointLoading && plan.meet_time && (
              <p className="meet-time-display">Meeting at <strong>{esc(safe(plan.meet_time))}</strong></p>
            )}
          </div>

          {midpointLoading && (
            <div className="midpoint-loading">
              <span className="spinner" /> Loading plan for this area…
            </div>
          )}

          {/* Lunch / Brunch / Dinner tabs */}
          {!midpointLoading && lunchOptions.length > 0 && (
            <div className="result-section">
              <div className="result-section-header">
                <span className="result-section-emoji">🍽️</span>
                <span className="result-section-title">{mealLabel.food}</span>
              </div>
              <div className="option-tabs">
                {lunchOptions.map((opt, i) => (
                  <button key={i} type="button"
                    className={`option-tab ${selectedLunch === i ? "active" : ""}`}
                    onClick={() => setSelectedLunch(i)}>
                    <span className="tab-num">#{i + 1}</span>
                    <span className="tab-name">{esc(safe(opt.name))}</span>
                    {opt.approx_cost && opt.approx_cost !== "N/A" && (
                      <span className="tab-sub">{esc(safe(opt.approx_cost))}</span>
                    )}
                  </button>
                ))}
              </div>
              {activeLunch && (
                <div className="option-detail">
                  <a className="detail-name" href={mapsLink(activeLunch.name, activeLunch.address)} target="_blank" rel="noopener noreferrer">
                    {esc(safe(activeLunch.name))}
                  </a>
                  <p className="detail-address">{esc(safe(activeLunch.address))}</p>
                  {activeLunch.cuisine && activeLunch.cuisine !== "N/A" && (
                    <p className="detail-meta">{esc(safe(activeLunch.cuisine))} · {esc(safe(activeLunch.approx_cost))}</p>
                  )}
                  <p className="detail-why">{esc(safe(activeLunch.why))}</p>
                </div>
              )}
            </div>
          )}

          {/* Activity tabs */}
          {!midpointLoading && activityOptions.length > 0 && (
            <div className="result-section">
              <div className="result-section-header">
                <span className="result-section-emoji">🎯</span>
                <span className="result-section-title">Things to do</span>
                {activityTheme && activityTheme !== "any" && (
                  <span className="theme-badge">{activityTheme}</span>
                )}
              </div>
              <div className="option-tabs">
                {activityOptions.map((opt, i) => (
                  <button key={i} type="button"
                    className={`option-tab ${selectedActivity === i ? "active" : ""}`}
                    onClick={() => setSelectedActivity(i)}>
                    <span className="tab-num">#{i + 1}</span>
                    <span className="tab-name">{esc(safe(opt.name))}</span>
                    {opt.type && opt.type !== "N/A" && (
                      <span className="tab-sub">{esc(safe(opt.type))}</span>
                    )}
                  </button>
                ))}
              </div>
              {activeActivity && (
                <div className="option-detail">
                  <a className="detail-name" href={mapsLink(activeActivity.name, activeActivity.address)} target="_blank" rel="noopener noreferrer">
                    {esc(safe(activeActivity.name))}
                  </a>
                  <p className="detail-address">{esc(safe(activeActivity.address))}</p>
                  {activeActivity.type && activeActivity.type !== "N/A" && (
                    <p className="detail-meta">{esc(safe(activeActivity.type))}</p>
                  )}
                  <p className="detail-why">{esc(safe(activeActivity.why))}</p>
                </div>
              )}
            </div>
          )}

          {/* Dessert tabs + type picker */}
          {!midpointLoading && dessertOptions.length > 0 && (
            <div className="result-section">
              <div className="result-section-header">
                <span className="result-section-emoji">☕</span>
                <span className="result-section-title">{mealLabel.after}</span>
              </div>
              <div className="dessert-type-row">
                {DESSERT_TYPES.map((d) => (
                  <button key={d.id} type="button"
                    className={`dessert-type-btn ${dessertType === d.id ? "active" : ""}`}
                    onClick={() => changeDessertType(d.id)} disabled={dessertLoading}>
                    {d.label}
                  </button>
                ))}
              </div>
              {dessertLoading ? (
                <div className="dessert-loading">
                  <span className="spinner" /> Finding spots…
                </div>
              ) : (
                <>
                  <div className="option-tabs">
                    {dessertOptions.map((opt, i) => (
                      <button key={i} type="button"
                        className={`option-tab ${selectedDessert === i ? "active" : ""}`}
                        onClick={() => setSelectedDessert(i)}>
                        <span className="tab-num">#{i + 1}</span>
                        <span className="tab-name">{esc(safe(opt.name))}</span>
                        {opt.type && opt.type !== "N/A" && (
                          <span className="tab-sub">{esc(safe(opt.type))}</span>
                        )}
                      </button>
                    ))}
                  </div>
                  {activeDessert && (
                    <div className="option-detail">
                      <a className="detail-name" href={mapsLink(activeDessert.name, activeDessert.address)} target="_blank" rel="noopener noreferrer">
                        {esc(safe(activeDessert.name))}
                      </a>
                      <p className="detail-address">{esc(safe(activeDessert.address))}</p>
                      {activeDessert.specialty && activeDessert.specialty !== "N/A" && (
                        <p className="detail-meta">{esc(safe(activeDessert.specialty))}</p>
                      )}
                      <p className="detail-why">{esc(safe(activeDessert.why))}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Transit */}
          {!midpointLoading && (
            <div className="transit-card">
              <div className="transit-header">
                <span className="transit-title">Getting there · {esc(safe(plan.meet_time ?? meetTime))}</span>
                <div className="transit-mode-toggle">
                  {TRANSPORT_MODES.map((m) => (
                    <button key={m.id} type="button"
                      className={`transit-mode-btn ${transitMode === m.id ? "active" : ""}`}
                      onClick={() => setTransitMode(m.id)}>
                      <span>{m.icon}</span><span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="transit-row">
                <span className="transit-who">{esc(safe(locA))}</span>
                <span className="transit-how">{esc(safe(plan.transit?.person_a?.[transitMode] ?? plan.transit?.person_a))}</span>
              </div>
              <div className="transit-row">
                <span className="transit-who">{esc(safe(locB))}</span>
                <span className="transit-how">{esc(safe(plan.transit?.person_b?.[transitMode] ?? plan.transit?.person_b))}</span>
              </div>
              {plan.transit?.meet_time_tip && plan.transit.meet_time_tip !== "N/A" && (
                <div className="timing-row">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                  </svg>
                  {esc(plan.transit.meet_time_tip)}
                </div>
              )}
            </div>
          )}

          {/* Backup */}
          {!midpointLoading && plan.backup_note && plan.backup_note !== "N/A" && (
            <div className="backup-card">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <div>
                <div className="backup-label">Backup plan</div>
                <p className="backup-text">{esc(plan.backup_note)}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="action-row">
            <button className="regen-btn" onClick={() => generate(true)} disabled={loading}>
              {loading ? "Regenerating…" : "↺ Regenerate plan"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
