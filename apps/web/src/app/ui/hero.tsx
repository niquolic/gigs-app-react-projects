import type { ReactNode } from "react";

const BEAMS = [
  { points: "150,0 -40,240 130,240", color: "#7775ff" },
  { points: "270,0 190,240 380,240", color: "#f472b6" },
  { points: "400,0 330,240 500,240", color: "#e8bd70" },
  { points: "520,0 540,240 730,240", color: "#7775ff" },
];
const CROWD = Array.from({ length: 23 }, (_, index) => ({ x: index * 28 - 8, y: 226 - ((index * 7) % 5) * 4, armsUp: index % 4 === 1 }));

/** Title banner with a stage scene: light beams above a crowd. */
export default function Hero({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <section className="relative isolate mb-4 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#241d52] via-[#171a3a] to-[#0d1423] p-5 pb-12 sm:mb-5 sm:p-10">
      <svg className="absolute inset-y-0 right-0 -z-10 h-full w-full sm:w-3/5 sm:mask-l-from-60%" viewBox="0 0 600 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          {BEAMS.map((beam, index) => (
            <linearGradient id={`hero-beam-${index}`} key={index} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={beam.color} stopOpacity=".55" /><stop offset="1" stopColor={beam.color} stopOpacity="0" /></linearGradient>
          ))}
        </defs>
        {BEAMS.map((beam, index) => <polygon key={index} points={beam.points} fill={`url(#hero-beam-${index})`} />)}
        <g fill="#080d19" stroke="#080d19" strokeWidth="6" strokeLinecap="round">
          {CROWD.map(({ x, y, armsUp }) => (
            <g key={x}>
              <circle cx={x} cy={y} r="8" />
              <ellipse cx={x} cy={y + 26} rx="17" ry="16" />
              {armsUp && <path d={`M${x - 13} ${y + 18}L${x - 17} ${y - 20}M${x + 13} ${y + 18}L${x + 18} ${y - 17}`} />}
            </g>
          ))}
        </g>
      </svg>
      <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">{title}<span className="text-amber-200">.</span></h1>
      <p className="mt-2 hidden max-w-md text-sm leading-6 text-slate-300 sm:block">{subtitle}</p>
      {children && <div className="mt-4 sm:mt-6">{children}</div>}
    </section>
  );
}
