"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LocationInfo } from "@/lib/types";

export default function Home() {
  const router = useRouter();
  const [locationState, setLocationState] = useState<
    "idle" | "loading" | "granted" | "denied" | "error"
  >("idle");
  const [location, setLocation] = useState<LocationInfo | null>(null);

  const requestLocation = async () => {
    setLocationState("loading");

    if (!navigator.geolocation) {
      setLocationState("error");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;

        let cityInfo = { city: "", neighborhood: "", country: "", displayName: "" };
        try {
          const res = await fetch(`/api/geocode?lat=${latitude}&lon=${longitude}`);
          if (res.ok) cityInfo = await res.json();
        } catch {
          // silently ignore geocoding errors
        }

        const locationData: LocationInfo = { latitude, longitude, ...cityInfo };
        sessionStorage.setItem("location", JSON.stringify(locationData));
        setLocation(locationData);
        setLocationState("granted");
      },
      () => {
        setLocationState("denied");
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  const startQuiz = () => router.push("/quiz");

  const skipLocation = () => {
    const fallback: LocationInfo = { latitude: 0, longitude: 0, displayName: "your area" };
    sessionStorage.setItem("location", JSON.stringify(fallback));
    router.push("/quiz");
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%)" }}
      />
      <div
        className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(56,189,248,0.06) 0%, transparent 70%)" }}
      />

      <div className="relative z-10 max-w-2xl w-full text-center animate-fade-in">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-lg"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
          >
            🧭
          </div>
        </div>

        <h1 className="text-5xl font-bold mb-4 leading-tight">
          <span className="shimmer-text">Discover</span>{" "}
          <span style={{ color: "#f0f0f5" }}>what&apos;s nearby</span>
        </h1>
        <p className="text-xl mb-3" style={{ color: "#9ca3af" }}>
          Tell us what kind of person you are.
        </p>
        <p className="mb-12 max-w-lg mx-auto leading-relaxed" style={{ color: "#6b7280" }}>
          Answer 8 A or B questions and we&apos;ll recommend nearby places you&apos;ll
          actually love — each with a match score and a personal reason why.
        </p>

        {/* Location CTA */}
        <div className="mb-8">
          {locationState === "idle" && (
            <div className="space-y-4">
              <button
                onClick={requestLocation}
                className="w-full max-w-sm mx-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-105 active:scale-95 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  boxShadow: "0 4px 24px rgba(99,102,241,0.4)",
                }}
              >
                <span className="text-xl">📍</span>
                Share my location &amp; start
              </button>
              <button
                onClick={skipLocation}
                className="block mx-auto text-sm underline underline-offset-2 transition-colors cursor-pointer"
                style={{ color: "#6b7280" }}
              >
                Continue without location
              </button>
            </div>
          )}

          {locationState === "loading" && (
            <div className="flex flex-col items-center gap-3" style={{ color: "#9ca3af" }}>
              <div
                className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: "#6366f1", borderTopColor: "transparent" }}
              />
              <p>Getting your location…</p>
            </div>
          )}

          {locationState === "granted" && location && (
            <div className="space-y-4 animate-fade-in-fast">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
                style={{
                  background: "rgba(34,197,94,0.1)",
                  border: "1px solid rgba(34,197,94,0.3)",
                  color: "#86efac",
                }}
              >
                <span>✓</span>
                <span>
                  {location.displayName
                    ? location.displayName.substring(0, 60)
                    : `${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)}`}
                </span>
              </div>
              <button
                onClick={startQuiz}
                className="w-full max-w-sm mx-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-105 active:scale-95 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  boxShadow: "0 4px 24px rgba(99,102,241,0.4)",
                }}
              >
                Start the quiz <span className="text-lg">→</span>
              </button>
            </div>
          )}

          {locationState === "denied" && (
            <div className="space-y-4 animate-fade-in-fast">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm"
                style={{
                  background: "rgba(251,146,60,0.1)",
                  border: "1px solid rgba(251,146,60,0.3)",
                  color: "#fdba74",
                }}
              >
                <span>⚠</span> Location denied — recommendations will be general
              </div>
              <button
                onClick={skipLocation}
                className="w-full max-w-sm mx-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-105 active:scale-95 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  boxShadow: "0 4px 24px rgba(99,102,241,0.4)",
                }}
              >
                Continue anyway <span className="text-lg">→</span>
              </button>
            </div>
          )}

          {locationState === "error" && (
            <div className="space-y-4">
              <p className="text-sm" style={{ color: "#f87171" }}>
                Geolocation not supported in this browser.
              </p>
              <button
                onClick={skipLocation}
                className="w-full max-w-sm mx-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-semibold text-white transition-all hover:scale-105 active:scale-95 cursor-pointer"
                style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
              >
                Continue without location
              </button>
            </div>
          )}
        </div>

        {/* Feature pills */}
        <div className="grid grid-cols-3 gap-4 mt-12 text-sm" style={{ color: "#6b7280" }}>
          {[
            { icon: "⚡", label: "8 quick questions" },
            { icon: "🎯", label: "Scored for you" },
            { icon: "💬", label: "Personal reasoning" },
          ].map(({ icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-2">
              <span className="text-2xl">{icon}</span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
