export const TICKET_TONES = ["yellow", "pink", "sky", "mint", "red", "lavender"] as const;
export type Tone = (typeof TICKET_TONES)[number] | "grey";

/** Coloured surface, with the text that goes on it. */
export const TONES: Record<Tone, string> = {
  yellow: "bg-yellow on-color",
  pink: "bg-pink on-color",
  sky: "bg-sky on-color",
  mint: "bg-mint on-color",
  red: "bg-red on-color",
  lavender: "bg-lavender on-color",
  grey: "bg-grey on-color",
};

/** Always the same colour for the same name: an artist, or a member. */
export function toneOf(name = ""): Tone {
  const sum = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return TICKET_TONES[sum % TICKET_TONES.length];
}

/** Colour at the top of a page, behind its navigation and its title: see PageHeader. */
export const BANDS = {
  yellow: "[--band:var(--yellow)]",
  pink: "[--band:var(--pink)]",
  sky: "[--band:var(--sky)]",
  mint: "[--band:var(--mint)]",
  red: "[--band:var(--red)]",
} as const;
export type Band = keyof typeof BANDS;
