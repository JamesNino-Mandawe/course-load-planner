export default function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
    >
      {/* Subtle architectural dot grid */}
      <div className="ambient-grid absolute inset-0 opacity-[0.35] dark:opacity-[0.18]" />

      {/* Slow-drifting atmospheric aura orbs */}
      <div className="ambient-orb-1 absolute -top-40 -left-32 h-[34rem] w-[34rem] rounded-full bg-[#7C1D2A]/[0.075] blur-[110px] dark:bg-[#9F1239]/[0.18]" />
      <div className="ambient-orb-2 absolute top-1/4 -right-40 h-[32rem] w-[32rem] rounded-full bg-[#C89B3C]/[0.08] blur-[120px] dark:bg-[#D97706]/[0.12]" />
      <div className="ambient-orb-3 absolute -bottom-48 left-1/3 h-[30rem] w-[30rem] rounded-full bg-[#334155]/[0.055] blur-[120px] dark:bg-[#4F46E5]/[0.12]" />
    </div>
  );
}
