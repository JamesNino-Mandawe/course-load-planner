"use client";

import { useEffect, useState } from "react";

const PHRASES = [
  "Plan your semester with clarity.",
  "Eliminate schedule clashes.",
  "Balance your engineering units.",
  "Build your weekly timetable.",
];

export default function HeroTypewriter() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(PHRASES[0].length);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = PHRASES[phraseIndex];

    if (!isDeleting && charCount === current.length) {
      const pause = setTimeout(() => setIsDeleting(true), 2100);
      return () => clearTimeout(pause);
    }

    if (isDeleting && charCount === 0) {
      const next = setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
      }, 260);
      return () => clearTimeout(next);
    }

    const step = setTimeout(
      () => {
        setCharCount((prev) => prev + (isDeleting ? -1 : 1));
      },
      isDeleting ? 36 : 68
    );

    return () => clearTimeout(step);
  }, [charCount, isDeleting, phraseIndex]);

  const visibleText = PHRASES[phraseIndex].slice(0, charCount);

  return (
    <span className="inline-flex min-h-[1.25em] items-center text-[#1D4ED8]">
      <span>{visibleText}</span>
      <span
        aria-hidden="true"
        className="typewriter-caret ml-1 inline-block h-[0.95em] w-[3px] rounded-full bg-[#1D4ED8]"
      />
    </span>
  );
}
