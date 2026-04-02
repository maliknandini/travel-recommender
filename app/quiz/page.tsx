"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { questions } from "@/lib/questions";
import { QuizAnswer, UserPreferences } from "@/lib/types";

export default function QuizPage() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [selected, setSelected] = useState<"A" | "B" | null>(null);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<"left" | "right">("right");

  const question = questions[currentIndex];
  const progress = ((currentIndex) / questions.length) * 100;

  useEffect(() => {
    // Check location exists
    const loc = sessionStorage.getItem("location");
    if (!loc) router.replace("/");
  }, [router]);

  const handleChoice = (choice: "A" | "B") => {
    if (animating || selected) return;
    setSelected(choice);
  };

  useEffect(() => {
    if (!selected) return;

    const timer = setTimeout(() => {
      const option = selected === "A" ? question.optionA : question.optionB;
      const newAnswer: QuizAnswer = {
        questionId: question.id,
        choice: selected,
        traits: option.traits,
      };
      const newAnswers = [...answers, newAnswer];

      if (currentIndex + 1 >= questions.length) {
        // Done — save and navigate
        const allTraits = newAnswers.flatMap((a) => a.traits);
        const prefs: UserPreferences = { traits: allTraits, answers: newAnswers };
        sessionStorage.setItem("preferences", JSON.stringify(prefs));
        router.push("/results");
      } else {
        setAnimating(true);
        setDirection("right");
        setTimeout(() => {
          setAnswers(newAnswers);
          setCurrentIndex((i) => i + 1);
          setSelected(null);
          setAnimating(false);
        }, 300);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [selected, answers, currentIndex, question, router]);

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden"
      key={currentIndex}
    >
      {/* Background */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(99,102,241,0.08) 0%, transparent 70%)" }}
      />

      <div className="relative z-10 w-full max-w-2xl">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium" style={{ color: "#9ca3af" }}>
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span className="text-sm" style={{ color: "#6b7280" }}>
              {question.category}
            </span>
          </div>
          <div
            className="w-full h-1.5 rounded-full overflow-hidden"
            style={{ background: "rgba(255,255,255,0.08)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
                background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
              }}
            />
          </div>
        </div>

        {/* Question card */}
        <div
          className={`animate-scale-in ${animating ? "opacity-0" : "opacity-100"}`}
          style={{ transition: "opacity 0.25s" }}
        >
          <h2
            className="text-3xl font-bold text-center mb-2"
            style={{ color: "#f0f0f5" }}
          >
            Which resonates more?
          </h2>
          <p className="text-center mb-10" style={{ color: "#6b7280" }}>
            Go with your gut — choose the one that feels more like you
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Option A */}
            <OptionCard
              letter="A"
              icon={question.optionA.icon}
              label={question.optionA.label}
              isSelected={selected === "A"}
              isOther={selected === "B"}
              onClick={() => handleChoice("A")}
              accentColor="#6366f1"
            />
            {/* Option B */}
            <OptionCard
              letter="B"
              icon={question.optionB.icon}
              label={question.optionB.label}
              isSelected={selected === "B"}
              isOther={selected === "A"}
              onClick={() => handleChoice("B")}
              accentColor="#8b5cf6"
            />
          </div>

          {/* OR divider for mobile */}
          <div className="flex items-center gap-3 my-1 sm:hidden">
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
            <span className="text-xs" style={{ color: "#4b5563" }}>OR</span>
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
          </div>
        </div>

        {/* Back button */}
        {currentIndex > 0 && !selected && (
          <div className="flex justify-center mt-8">
            <button
              onClick={() => {
                const prev = answers.slice(0, -1);
                setAnswers(prev);
                setCurrentIndex((i) => i - 1);
                setSelected(null);
              }}
              className="text-sm transition-colors"
              style={{ color: "#4b5563" }}
            >
              ← Back
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

function OptionCard({
  letter,
  icon,
  label,
  isSelected,
  isOther,
  onClick,
  accentColor,
}: {
  letter: string;
  icon: string;
  label: string;
  isSelected: boolean;
  isOther: boolean;
  onClick: () => void;
  accentColor: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={!!isOther || !!isSelected}
      className="option-card w-full text-left p-6 rounded-2xl relative"
      style={{
        background: isSelected
          ? `linear-gradient(135deg, ${accentColor}22, ${accentColor}11)`
          : "rgba(255,255,255,0.04)",
        border: isSelected
          ? `2px solid ${accentColor}`
          : "2px solid rgba(255,255,255,0.08)",
        opacity: isOther ? 0.4 : 1,
        transform: isSelected ? "scale(1.02)" : undefined,
        transition: "all 0.2s ease",
        cursor: isOther || isSelected ? "default" : "pointer",
        boxShadow: isSelected ? `0 0 24px ${accentColor}33` : undefined,
      }}
    >
      {/* Letter badge */}
      <div
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold mb-4"
        style={{
          background: isSelected ? accentColor : "rgba(255,255,255,0.08)",
          color: isSelected ? "white" : "#9ca3af",
        }}
      >
        {letter}
      </div>

      {/* Icon */}
      <div className="text-4xl mb-3">{icon}</div>

      {/* Label */}
      <p
        className="text-base leading-snug font-medium"
        style={{ color: isSelected ? "#f0f0f5" : "#d1d5db" }}
      >
        {label}
      </p>

      {/* Checkmark */}
      {isSelected && (
        <div
          className="absolute top-4 right-4 w-6 h-6 rounded-full flex items-center justify-center text-sm"
          style={{ background: accentColor }}
        >
          ✓
        </div>
      )}
    </button>
  );
}
