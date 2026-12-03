"use client";

import { useEffect, useState } from "react";

const PHRASES = [
  "Lock in your focus.",
  "Plan your semester calmly.",
  "Zero schedule overlaps.",
  "Balance your study load.",
];

export default function HeroTypewriter() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(PHRASES[0].length);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = PHRASES[phraseIndex];

    if (!isDeleting && charCount === current.length) {
      const pause = setTimeout(() => setIsDeleting(true), 2200);
      return () => clearTimeout(pause);
    }

    if (isDeleting && charCount === 0) {
      const next = setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
      }, 280);
      return () => clearTimeout(next);
    }

    const step = setTimeout(
      () => {
        setCharCount((prev) => prev + (isDeleting ? -1 : 1));
      },
      isDeleting ? 38 : 70
    );

    return () => clearTimeout(step);
  }, [charCount, isDeleting, phraseIndex]);

  const visibleText = PHRASES[phraseIndex].slice(0, charCount);

  return (
    <span className="inline-flex min-h-[1.25em] items-center text-[#881337]">
      <span>{visibleText}</span>
      <span
        aria-hidden="true"
        className="typewriter-caret ml-1 inline-block h-[0.95em] w-[2.5px] rounded-full bg-[#881337]"
      />
    </span>
  );
}
