const VALID_VIBES = ["chill indoors", "foodie crawl", "outdoorsy and active", "surprise us"];
const VALID_CUISINES = ["any", "South Indian", "North Indian", "Chinese / Asian", "Continental", "Cafe / Brunch", "Biryani / Mughlai"];
const VALID_ACTIVITY_THEMES = [
  "any",
  // Outdoor themes
  "Parks & Nature", "Book Hunting", "Shopping", "Fairs & Markets", "Heritage Walk", "Street Food",
  // Indoor themes
  "Pubs & Bars", "Live Music", "Art Galleries", "Dancing", "Gaming Cafes", "Comedy Shows",
];
const VALID_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function validateInputs(locA, locB, vibe, cuisine, meetTime, activityTheme, day) {
  if (!locA || !locA.trim()) return "Person A location is required.";
  if (!locB || !locB.trim()) return "Person B location is required.";
  if (locA.trim().length > 80) return "Person A location is too long.";
  if (locB.trim().length > 80) return "Person B location is too long.";
  if (!vibe || !VALID_VIBES.includes(vibe)) return "Please select a valid vibe.";
  if (cuisine && !VALID_CUISINES.includes(cuisine)) return "Please select a valid cuisine.";
  if (meetTime && !/^\d{2}:\d{2}$/.test(meetTime)) return "Please enter a valid meet time.";
  if (activityTheme && !VALID_ACTIVITY_THEMES.includes(activityTheme)) return "Please select a valid activity theme.";
  if (day && !VALID_DAYS.includes(day)) return "Please select a valid day.";
  return null;
}
