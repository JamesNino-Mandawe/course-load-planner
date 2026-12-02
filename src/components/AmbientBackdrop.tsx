export default function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
    >
      {/* Masked architectural grid */}
      <div className="ambient-arch-grid absolute inset-0" />

      {/* Slow-moving diagonal light beam */}
      <div className="ambient-beam absolute -inset-y-1/4 -left-1/2 w-[200%]" />

      {/* Rich, slow-drifting aurora ribbons (clearly visible, calm, GPU-composited) */}
      <div className="ambient-ribbon-1 absolute -top-36 left-[8%] h-[34rem] w-[44rem] rounded-full bg-gradient-to-br from-[#881337]/22 via-[#BE123C]/14 to-transparent blur-[90px] dark:from-[#E11D48]/30 dark:via-[#9F1239]/22 dark:to-transparent" />
      <div className="ambient-ribbon-2 absolute top-[18%] -right-32 h-[32rem] w-[42rem] rounded-full bg-gradient-to-tl from-[#D97706]/20 via-[#F59E0B]/12 to-transparent blur-[95px] dark:from-[#F59E0B]/22 dark:via-[#B45309]/15 dark:to-transparent" />
      <div className="ambient-ribbon-3 absolute -bottom-44 left-[22%] h-[30rem] w-[46rem] rounded-full bg-gradient-to-tr from-[#334155]/16 via-[#6366F1]/10 to-transparent blur-[100px] dark:from-[#4F46E5]/24 dark:via-[#312E81]/18 dark:to-transparent" />
    </div>
  );
}
