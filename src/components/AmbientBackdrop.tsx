export default function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
    >
      {/* Deep Midnight Cobalt-Sapphire Base Canvas */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_0%,#162A7A_0%,#0B1442_48%,#05091F_100%)] dark:bg-[radial-gradient(ellipse_90%_70%_at_50%_0%,#162A7A_0%,#0B1442_48%,#05091F_100%)] light-mode-canvas" />

      {/* Top & bottom ambient cobalt light washes matching reference */}
      <div className="absolute -top-32 left-1/2 h-[26rem] w-[58rem] -translate-x-1/2 rounded-full bg-[#2563EB]/25 blur-[120px]" />
      <div className="absolute -bottom-36 left-1/2 h-[22rem] w-[46rem] -translate-x-1/2 rounded-full bg-[#38BDF8]/18 blur-[120px]" />

      {/* Animated SVG PCB Circuit Traces with Luminous Traveling Signal Pulses */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-90"
        fill="none"
      >
        <defs>
          <filter id="circuitGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="pulseCyan" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="50%" stopColor="#60A5FA" stopOpacity="1" />
            <stop offset="100%" stopColor="#E0F2FE" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Static Faint Circuit Network Layer */}
        <g stroke="#3B82F6" strokeOpacity="0.24" strokeWidth="1.4">
          <path d="M0 160 H180 V380 H260 V540 H120" />
          <path d="M120 0 V210 H360 V110 H520" />
          <path d="M290 900 V580 H460 V420 H340 V260" />
          <path d="M480 0 V240 H690 V130 H880 V260" />
          <path d="M620 900 V620 H790 V480 H640 V310" />
          <path d="M840 0 V180 H1020 V340 H910 V540 H1180" />
          <path d="M1060 900 V610 H1240 V410 H1440" />
          <path d="M1180 0 V260 L1270 350 H1440" />
          <path d="M0 680 H220 V790 H540 V900" />
          <path d="M760 900 V740 H1010 V560 H1340 V780 H1090" />
          <path d="M390 0 V140 L460 210 H620" />
          <path d="M960 0 V120 H1160 V220 H1320 V80" />
        </g>

        {/* Animated Luminous Signal Pulses Traveling Along Circuit Paths */}
        <g filter="url(#circuitGlow)" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M0 160 H180 V380 H260 V540 H120"
            stroke="#38BDF8"
            strokeWidth="2.4"
            className="circuit-pulse-1"
          />
          <path
            d="M480 0 V240 H690 V130 H880 V260"
            stroke="#60A5FA"
            strokeWidth="2.4"
            className="circuit-pulse-2"
          />
          <path
            d="M840 0 V180 H1020 V340 H910 V540 H1180"
            stroke="#38BDF8"
            strokeWidth="2.6"
            className="circuit-pulse-3"
          />
          <path
            d="M620 900 V620 H790 V480 H640 V310"
            stroke="#7DD3FC"
            strokeWidth="2.4"
            className="circuit-pulse-4"
          />
          <path
            d="M1180 0 V260 L1270 350 H1440"
            stroke="#38BDF8"
            strokeWidth="2.4"
            className="circuit-pulse-2"
          />
          <path
            d="M290 900 V580 H460 V420 H340 V260"
            stroke="#60A5FA"
            strokeWidth="2.2"
            className="circuit-pulse-3"
          />
          <path
            d="M760 900 V740 H1010 V560 H1340 V780 H1090"
            stroke="#38BDF8"
            strokeWidth="2.5"
            className="circuit-pulse-1"
          />
          <path
            d="M120 0 V210 H360 V110 H520"
            stroke="#93C5FD"
            strokeWidth="2.2"
            className="circuit-pulse-4"
          />
        </g>

        {/* Subtle Glowing Circuit Nodes */}
        <g fill="#60A5FA" fillOpacity="0.65">
          <circle cx="180" cy="380" r="3" />
          <circle cx="360" cy="210" r="3" />
          <circle cx="690" cy="240" r="3.5" />
          <circle cx="1020" cy="180" r="3" />
          <circle cx="910" cy="540" r="3.5" />
          <circle cx="1270" cy="350" r="3.5" />
          <circle cx="460" cy="580" r="3" />
          <circle cx="790" cy="620" r="3" />
          <circle cx="1010" cy="740" r="3.5" />
        </g>
      </svg>

      {/* Soft center vignette so cards remain ultra-crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_40%,transparent_25%,rgba(4,8,26,0.55)_100%)]" />
    </div>
  );
}
