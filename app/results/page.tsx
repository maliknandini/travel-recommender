"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { UserPreferences, LocationInfo, Recommendation } from "@/lib/types";

export default function ResultsPage() {
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streamText, setStreamText] = useState("");
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const hasFetched = useRef(false);

  useEffect(() => {
    const locRaw = sessionStorage.getItem("location");
    const prefRaw = sessionStorage.getItem("preferences");

    if (!locRaw || !prefRaw) {
      router.replace("/");
      return;
    }

    const loc: LocationInfo = JSON.parse(locRaw);
    const prefs: UserPreferences = JSON.parse(prefRaw);
    setLocation(loc);
    setPreferences(prefs);
  }, [router]);

  useEffect(() => {
    if (!location || !preferences || hasFetched.current) return;
    hasFetched.current = true;

    const fetchRecommendations = async () => {
      try {
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ preferences, location }),
        });

        if (res.status === 429) {
          const { error } = await res.json();
          throw new Error(error ?? "Too many requests. Please try again later.");
        }
        if (!res.ok) throw new Error("API request failed");
        if (!res.body) throw new Error("No response body");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          accumulated += chunk;
          setStreamText(accumulated);
        }

        // Parse the JSON from the accumulated text
        const jsonMatch = accumulated.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsed: Recommendation[] = JSON.parse(jsonMatch[0]);
          setRecommendations(parsed);
        } else {
          throw new Error("Could not parse recommendations");
        }
      } catch (err) {
        console.error(err);
        setError("Something went wrong generating recommendations. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [location, preferences]);

  const locationLabel =
    location?.displayName
      ? location.displayName.substring(0, 50)
      : location?.city || "your area";

  const topTraits = preferences
    ? [...new Set(preferences.traits)].slice(0, 5)
    : [];

  return (
    <main className="min-h-screen px-4 py-12 relative overflow-hidden">
      {/* Background */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(99,102,241,0.1) 0%, transparent 70%)" }}
      />

      <div className="relative z-10 max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm mb-5"
            style={{
              background: "rgba(99,102,241,0.12)",
              border: "1px solid rgba(99,102,241,0.25)",
              color: "#a5b4fc",
            }}
          >
            <span>📍</span> {locationLabel}
          </div>
          <h1 className="text-4xl font-bold mb-3" style={{ color: "#f0f0f5" }}>
            Your personalized picks
          </h1>
          <p style={{ color: "#9ca3af" }}>
            Based on your personality, here&apos;s what we think you&apos;ll love
          </p>

          {/* Traits */}
          {topTraits.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 mt-5">
              {topTraits.map((trait) => (
                <span
                  key={trait}
                  className="px-3 py-1 rounded-full text-xs font-medium capitalize"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#9ca3af",
                  }}
                >
                  {trait.replace(/-/g, " ")}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center gap-6 py-16 animate-fade-in">
            <div className="relative">
              <div
                className="w-16 h-16 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: "#6366f1", borderTopColor: "transparent" }}
              />
              <div
                className="absolute inset-0 w-16 h-16 rounded-full border-2 border-t-transparent animate-spin"
                style={{
                  borderColor: "transparent",
                  borderRightColor: "#8b5cf6",
                  animationDelay: "0.15s",
                  animationDuration: "0.9s",
                }}
              />
            </div>
            <div className="text-center">
              <p className="font-medium mb-1" style={{ color: "#e5e7eb" }}>
                Finding your perfect spots…
              </p>
              <p className="text-sm" style={{ color: "#6b7280" }}>
                Analysing your personality &amp; local knowledge
              </p>
            </div>

            {/* Streaming preview */}
            {streamText.length > 10 && (
              <div
                className="w-full max-w-md p-4 rounded-xl text-xs font-mono opacity-40"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  color: "#9ca3af",
                  maxHeight: "80px",
                  overflow: "hidden",
                }}
              >
                {streamText.slice(-200)}
              </div>
            )}
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="text-center py-16 animate-fade-in">
            <div className="text-5xl mb-4">😕</div>
            <p className="mb-6" style={{ color: "#f87171" }}>{error}</p>
            <button
              onClick={() => router.push("/")}
              className="px-6 py-3 rounded-xl font-semibold text-white"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
            >
              Try again
            </button>
          </div>
        )}

        {/* Recommendations */}
        {!loading && !error && recommendations.length > 0 && (
          <div className="space-y-4">
            {recommendations.map((rec, idx) => (
              <RecommendationCard key={rec.name} rec={rec} rank={idx + 1} delay={idx * 80} />
            ))}

            {/* Restart button */}
            <div className="text-center pt-8">
              <button
                onClick={() => {
                  sessionStorage.removeItem("preferences");
                  router.push("/quiz");
                }}
                className="px-6 py-3 rounded-xl font-semibold text-white transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#d1d5db",
                }}
              >
                Retake quiz
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function ScoreRing({ score }: { score: number }) {
  const size = 56;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 10) * circumference;

  const color =
    score >= 9 ? "#22c55e" : score >= 7 ? "#6366f1" : score >= 5 ? "#f59e0b" : "#6b7280";

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{ color }}
      >
        <span className="text-base font-bold leading-none">{score}</span>
        <span className="text-xs leading-none opacity-60">/10</span>
      </div>
    </div>
  );
}

function RecommendationCard({
  rec,
  rank,
  delay,
}: {
  rec: Recommendation;
  rank: number;
  delay: number;
}) {
  return (
    <div
      className="p-6 rounded-2xl animate-fade-in"
      style={{
        animationDelay: `${delay}ms`,
        animationFillMode: "both",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div className="flex items-start gap-4">
        {/* Score ring */}
        <ScoreRing score={rec.score} />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="text-lg font-semibold leading-snug" style={{ color: "#f0f0f5" }}>
              {rec.name}
            </h3>
            <span
              className="flex-shrink-0 text-xs px-2.5 py-1 rounded-full capitalize"
              style={{
                background: "rgba(99,102,241,0.12)",
                color: "#a5b4fc",
                border: "1px solid rgba(99,102,241,0.2)",
              }}
            >
              {rec.type}
            </span>
          </div>

          <p className="text-sm mb-3 leading-relaxed" style={{ color: "#9ca3af" }}>
            {rec.description}
          </p>

          {/* Reasoning */}
          <div
            className="p-3 rounded-xl mb-3"
            style={{
              background: "rgba(99,102,241,0.06)",
              border: "1px solid rgba(99,102,241,0.12)",
            }}
          >
            <p className="text-sm leading-relaxed" style={{ color: "#c4b5fd" }}>
              <span className="font-medium" style={{ color: "#a5b4fc" }}>
                Why you&apos;ll love it:{" "}
              </span>
              {rec.reasoning}
            </p>
          </div>

          {/* Tags */}
          {rec.tags && rec.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {rec.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded-full capitalize"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    color: "#6b7280",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
