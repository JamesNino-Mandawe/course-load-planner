export default function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
    >
      {/* Warm Natural Alabaster & Sand Canvas */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#F2E7DD] via-[#FAF6F0] to-[#F1E8D7]" />

      {/* Clearly Visible Slow-Drifting Warm Aurora Washes */}
      <div className="ambient-ribbon-1 absolute -top-28 -left-24 h-[32rem] w-[42rem] rounded-full bg-gradient-to-br from-[#9F1239]/22 via-[#E11D48]/12 to-transparent blur-[85px]" />
      <div className="ambient-ribbon-2 absolute top-[20%] -right-28 h-[30rem] w-[40rem] rounded-full bg-gradient-to-tl from-[#D97706]/24 via-[#F59E0B]/14 to-transparent blur-[90px]" />
      <div className="ambient-ribbon-3 absolute -bottom-32 left-[24%] h-[28rem] w-[42rem] rounded-full bg-gradient-to-tr from-[#881337]/16 via-[#FB7185]/12 to-transparent blur-[95px]" />

      {/* Upward-Looping Engineering & Study Icon Watermark */}
      <div className="ambient-icon-loop absolute inset-0 opacity-[0.45]" />

      {/* Crisp, Noticeable Animated PCB Circuit Traces & Luminous Pulses */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <defs>
          <filter id="warmGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base Circuit Network */}
        <g stroke="#881337" strokeOpacity="0.16" strokeWidth="1.4">
          <path d="M0 150 H170 V390 H250 V560 H90" />
          <path d="M110 0 V200 H350 V100 H540" />
          <path d="M270 900 V590 H450 V430 H330 V250" />
          <path d="M470 0 V230 H700 V120 H890 V250" />
          <path d="M610 900 V630 H800 V470 H640 V300" />
          <path d="M850 0 V175 H1030 V345 H920 V545 H1210" />
          <path d="M1070 900 V600 H1260 V400 H1440" />
          <path d="M1190 0 V250 L1280 340 H1440" />
          <path d="M0 690 H210 V800 H550 V900" />
          <path d="M770 900 V735 H1020 V555 H1350 V785 H1100" />
        </g>

        {/* Noticeable Traveling Warm Maroon & Burnished Gold Signal Pulses */}
        <g filter="url(#warmGlow)" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M0 150 H170 V390 H250 V560 H90"
            stroke="#881337"
            strokeOpacity="0.68"
            strokeWidth="2.5"
            className="circuit-pulse-1"
          />
          <path
            d="M470 0 V230 H700 V120 H890 V250"
            stroke="#B45309"
            strokeOpacity="0.65"
            strokeWidth="2.5"
            className="circuit-pulse-2"
          />
          <path
            d="M850 0 V175 H1030 V345 H920 V545 H1210"
            stroke="#9F1239"
            strokeOpacity="0.65"
            strokeWidth="2.6"
            className="circuit-pulse-3"
          />
          <path
            d="M610 900 V630 H800 V470 H640 V300"
            stroke="#D97706"
            strokeOpacity="0.62"
            strokeWidth="2.4"
            className="circuit-pulse-4"
          />
          <path
            d="M1190 0 V250 L1280 340 H1440"
            stroke="#881337"
            strokeOpacity="0.68"
            strokeWidth="2.5"
            className="circuit-pulse-2"
          />
          <path
            d="M1070 900 V600 H1260 V400 H1440"
            stroke="#B45309"
            strokeOpacity="0.62"
            strokeWidth="2.4"
            className="circuit-pulse-1"
          />
          <path
            d="M0 690 H210 V800 H550 V900"
            stroke="#9F1239"
            strokeOpacity="0.6"
            strokeWidth="2.4"
            className="circuit-pulse-4"
          />
        </g>

        {/* Gently Pulsing Circuit Junction Nodes */}
        <g fill="#881337" fillOpacity="0.48" className="node-pulse">
          <circle cx="170" cy="390" r="3.5" />
          <circle cx="350" cy="200" r="3.5" />
          <circle cx="700" cy="230" r="4" />
          <circle cx="1030" cy="175" r="3.5" />
          <circle cx="920" cy="545" r="4" />
          <circle cx="1280" cy="340" r="4" />
          <circle cx="450" cy="590" r="3.5" />
          <circle cx="800" cy="630" r="3.5" />
          <circle cx="1020" cy="735" r="4" />
        </g>
      </svg>
    </div>
  );
}
