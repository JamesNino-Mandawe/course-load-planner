"use client";

import { useEffect, useState } from "react";

const PHRASES = [
  "Plan your semester.",
  "Balance your units.",
  "Zero schedule conflicts.",
  "Lock in your focus.",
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
      }, 280);
      return () => clearTimeout(next);
    }

    const step = setTimeout(
      () => {
        setCharCount((prev) => prev + (isDeleting ? -1 : 1));
      },
      isDeleting ? 42 : 78
    );

    return () => clearTimeout(step);
  }, [charCount, isDeleting, phraseIndex]);

  const visibleText = PHRASES[phraseIndex].slice(0, charCount);

  return (
    <span className="mt-1.5 inline-flex min-h-[1.25em] items-center justify-center text-[#881337] dark:text-[#FB7185]">
      <span>{visibleText}</span>
      <span
        aria-hidden="true"
        className="typewriter-caret ml-1 inline-block h-[0.95em] w-[3.5px] rounded-full bg-[#881337] dark:bg-[#FB7185]"
      />
    </span>
  );
}
