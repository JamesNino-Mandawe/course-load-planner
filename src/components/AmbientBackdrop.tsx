export default function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
    >
      {/* Calm Light Ice-Mist Base Canvas */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#F4F8FD] via-[#F9FBFE] to-[#EEF4FB]" />

      {/* Soft calm sky-blue ambient washes */}
      <div className="absolute -top-36 left-1/4 h-[26rem] w-[42rem] rounded-full bg-[#93C5FD]/25 blur-[120px]" />
      <div className="absolute -bottom-36 right-1/4 h-[24rem] w-[38rem] rounded-full bg-[#BAE6FD]/30 blur-[120px]" />

      {/* Subtle Animated PCB Circuit Traces in Calm Sky-Blue */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        {/* Static Fine Circuit Network */}
        <g stroke="#94A3B8" strokeOpacity="0.22" strokeWidth="1.2">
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
        </g>

        {/* Smooth Calm Blue Pulses Traveling Along Circuit Paths */}
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M0 160 H180 V380 H260 V540 H120"
            stroke="#3B82F6"
            strokeOpacity="0.45"
            strokeWidth="2"
            className="circuit-pulse-1"
          />
          <path
            d="M480 0 V240 H690 V130 H880 V260"
            stroke="#0EA5E9"
            strokeOpacity="0.42"
            strokeWidth="2"
            className="circuit-pulse-2"
          />
          <path
            d="M840 0 V180 H1020 V340 H910 V540 H1180"
            stroke="#2563EB"
            strokeOpacity="0.4"
            strokeWidth="2"
            className="circuit-pulse-3"
          />
          <path
            d="M620 900 V620 H790 V480 H640 V310"
            stroke="#0284C7"
            strokeOpacity="0.42"
            strokeWidth="2"
            className="circuit-pulse-4"
          />
          <path
            d="M1180 0 V260 L1270 350 H1440"
            stroke="#3B82F6"
            strokeOpacity="0.42"
            strokeWidth="2"
            className="circuit-pulse-2"
          />
          <path
            d="M760 900 V740 H1010 V560 H1340 V780 H1090"
            stroke="#0EA5E9"
            strokeOpacity="0.4"
            strokeWidth="2"
            className="circuit-pulse-1"
          />
        </g>

        {/* Delicate Circuit Nodes */}
        <g fill="#3B82F6" fillOpacity="0.32">
          <circle cx="180" cy="380" r="2.5" />
          <circle cx="360" cy="210" r="2.5" />
          <circle cx="690" cy="240" r="3" />
          <circle cx="1020" cy="180" r="2.5" />
          <circle cx="910" cy="540" r="3" />
          <circle cx="1270" cy="350" r="3" />
          <circle cx="460" cy="580" r="2.5" />
          <circle cx="790" cy="620" r="2.5" />
          <circle cx="1010" cy="740" r="3" />
        </g>
      </svg>
    </div>
  );
}
