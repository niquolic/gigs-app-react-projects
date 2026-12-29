const PATHS = {
  back: "M19 12H5M11 5.5L4.5 12l6.5 6.5",
  forward: "M5 12h14M13 5.5l6.5 6.5-6.5 6.5",
  plus: "M12 4v16M4 12h16",
  minus: "M4 12h16",
  expand: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  pin: "M12 21s-7-6.4-7-11.5a7 7 0 0 1 14 0C19 14.6 12 21 12 21zM12 7.5v4M10 9.5h4",
  close: "M5 5l14 14M19 5L5 19",
  check: "M4 12.5l5.5 5.5L20 6.5",
  pencil: "M4 20l1.2-5L16.5 3.7l3.8 3.8L9 18.8z",
  chart: "M4.5 20V11M12 20V4M19.5 20v-6",
  calendar: "M4 6h16v14H4zM4 10.5h16M8 3v5M16 3v5",
  heart: "M12 20L4 12a5 5 0 0 1 8-5.8A5 5 0 0 1 20 12z",
  upload: "M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19.5h14",
};

export type IconName = keyof typeof PATHS;

export default function Icon({ name, className }: { name: IconName; className: string }) {
  return <svg className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden="true"><path d={PATHS[name]} /></svg>;
}
