const PATHS = {
  plus: "M12 4v16M4 12h16",
  close: "M5 5l14 14M19 5L5 19",
  check: "M4 12.5l5.5 5.5L20 6.5",
  pencil: "M4 20l1.2-5L16.5 3.7l3.8 3.8L9 18.8z",
  upload: "M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19.5h14",
};

export type IconName = keyof typeof PATHS;

export default function Icon({ name, className }: { name: IconName; className: string }) {
  return <svg className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden="true"><path d={PATHS[name]} /></svg>;
}
