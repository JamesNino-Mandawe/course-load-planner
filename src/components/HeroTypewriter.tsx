"use client";

import { useEffect, useState } from "react";

const PHRASES = [
  "Architect your semester.",
  "Eliminate schedule clashes.",
  "Master your engineering load.",
  "Deploy your weekly plan.",
];

export default function HeroTypewriter() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(PHRASES[0].length);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = PHRASES[phraseIndex];

    if (!isDeleting && charCount === current.length) {
      const pause = setTimeout(() => setIsDeleting(true), 2000);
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
      isDeleting ? 38 : 72
    );

    return () => clearTimeout(step);
  }, [charCount, isDeleting, phraseIndex]);

  const visibleText = PHRASES[phraseIndex].slice(0, charCount);

  return (
    <span className="mt-2 inline-flex min-h-[1.2em] items-center justify-center text-[#38BDF8]">
      <span>{visibleText}</span>
      <span
        aria-hidden="true"
        className="typewriter-caret ml-1.5 inline-block h-[0.92em] w-[4px] rounded-full bg-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.85)]"
      />
    </span>
  );
}
