export default function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
    >
      {/* Soft warm academic gradient wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#F4ECE4] via-[#FAF7F2] to-[#F3EDE1] dark:from-[#120B0E] dark:via-[#0B0A0C] dark:to-[#110F14]" />

      {/* Seamless upward looping Computer Engineering & Study icon pattern */}
      <div className="ambient-icon-loop absolute inset-0 opacity-[0.42] dark:opacity-[0.22]" />

      {/* Subtle edge vignette so center content pops crisply */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_30%,transparent_45%,rgba(244,236,228,0.65)_100%)] dark:bg-[radial-gradient(ellipse_75%_65%_at_50%_30%,transparent_45%,rgba(9,8,10,0.75)_100%)]" />
    </div>
  );
}
