import { QuizQuestion } from "./types";

export const questions: QuizQuestion[] = [
  {
    id: "dining",
    category: "Food & Drink",
    optionA: {
      label: "An elegant restaurant with a curated menu and refined ambiance",
      icon: "🍷",
      traits: ["fine-dining", "upscale", "quiet", "curated"],
    },
    optionB: {
      label: "A lively street food market buzzing with local vendors",
      icon: "🌮",
      traits: ["street-food", "local", "casual", "social", "authentic"],
    },
  },
  {
    id: "culture",
    category: "Culture & History",
    optionA: {
      label: "Ancient ruins, historical monuments, and old-town architecture",
      icon: "🏛️",
      traits: ["history", "architecture", "heritage", "learning"],
    },
    optionB: {
      label: "Contemporary art galleries and cutting-edge creative spaces",
      icon: "🎨",
      traits: ["art", "modern", "creative", "trendy"],
    },
  },
  {
    id: "activity",
    category: "Activities",
    optionA: {
      label: "Hiking trails, parks, and outdoor adventures in nature",
      icon: "🥾",
      traits: ["outdoor", "active", "nature", "adventure", "exercise"],
    },
    optionB: {
      label: "Cozy museums, bookshops, and indoor cultural experiences",
      icon: "📚",
      traits: ["indoor", "relaxed", "intellectual", "calm"],
    },
  },
  {
    id: "vibe",
    category: "Atmosphere",
    optionA: {
      label: "Quiet, hidden-gem spots known only to locals",
      icon: "🕯️",
      traits: ["hidden-gem", "intimate", "local", "peaceful", "quiet"],
    },
    optionB: {
      label: "Iconic landmarks and viewpoints that everyone talks about",
      icon: "📸",
      traits: ["iconic", "popular", "photogenic", "landmark"],
    },
  },
  {
    id: "exploration",
    category: "Exploration Style",
    optionA: {
      label: "Wandering through vibrant markets and shopping districts",
      icon: "🛍️",
      traits: ["shopping", "social", "discovery", "lively", "browsing"],
    },
    optionB: {
      label: "Following a guided tour or structured walk with deep storytelling",
      icon: "🗺️",
      traits: ["guided", "structured", "learning", "storytelling", "in-depth"],
    },
  },
  {
    id: "nature",
    category: "Scenery",
    optionA: {
      label: "Waterfront areas — harbors, rivers, lakes, or the coast",
      icon: "🌊",
      traits: ["waterfront", "scenic", "relaxing", "open-air"],
    },
    optionB: {
      label: "Urban rooftops, skylines, and city panoramas",
      icon: "🏙️",
      traits: ["urban", "skyline", "city-views", "architectural"],
    },
  },
  {
    id: "social",
    category: "Social Vibe",
    optionA: {
      label: "Lively nightlife, live music, and entertainment venues",
      icon: "🎶",
      traits: ["nightlife", "lively", "entertainment", "social", "music"],
    },
    optionB: {
      label: "Serene gardens, temples, or meditation-friendly spaces",
      icon: "🌿",
      traits: ["serene", "peaceful", "spiritual", "nature", "quiet"],
    },
  },
  {
    id: "food_type",
    category: "Cuisine",
    optionA: {
      label: "Traditional local cuisine — the dishes this place is famous for",
      icon: "🍲",
      traits: ["traditional", "local-cuisine", "authentic", "heritage"],
    },
    optionB: {
      label: "International and fusion spots with creative, global flavors",
      icon: "🌍",
      traits: ["international", "fusion", "cosmopolitan", "eclectic"],
    },
  },
];
