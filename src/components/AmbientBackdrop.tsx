export default function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
    >
      {/* Rich warm studio canvas */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#F3E9E2] via-[#FAF7F2] to-[#F3ECDC] dark:from-[#120A0E] dark:via-[#0B0A0D] dark:to-[#100D14]" />

      {/* Soft atmospheric depth glows */}
      <div className="absolute -top-44 left-[12%] h-[30rem] w-[38rem] rounded-full bg-[#881337]/[0.09] blur-[110px] dark:bg-[#E11D48]/[0.18]" />
      <div className="absolute bottom-[-12rem] right-[10%] h-[28rem] w-[36rem] rounded-full bg-[#D97706]/[0.09] blur-[110px] dark:bg-[#F59E0B]/[0.12]" />

      {/* Crisp dual-tone Computer Engineering & Academic icons looping upward */}
      <div className="ambient-icon-loop absolute inset-0 opacity-[0.62] dark:opacity-[0.34]" />

      {/* Gentle edge vignette to frame the workspace */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_70%_at_50%_32%,transparent_48%,rgba(243,233,226,0.68)_100%)] dark:bg-[radial-gradient(ellipse_78%_70%_at_50%_32%,transparent_48%,rgba(11,10,13,0.78)_100%)]" />
    </div>
  );
}
