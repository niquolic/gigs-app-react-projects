/** Width of a letter compared with its size, measured in Archivo for the utilities of globals.css. */
const LETTERS = {
  // Always in capitals.
  poster: (letter: string) => (/[MW]/i.test(letter) ? 0.71 : /[\p{L}&]/u.test(letter) ? 0.51 : /\d/.test(letter) ? 0.43 : 0.3),
  title: (letter: string) => (/[MWmw]/.test(letter) ? 1.17 : /[\p{Lu}&]/u.test(letter) ? 0.94 : /[\p{L}\d€]/u.test(letter) ? 0.78 : 0.38),
};
/** Longer names are written on two lines rather than in small letters. */
const ONE_LINE = 14;

type FitOptions = {
  letters: keyof typeof LETTERS;
  /** Where the text may be cut: nowhere, between two words, or only when the name is long. */
  wrap: "never" | "words" | "long";
  /** In rem. */
  min: number;
  max: number;
  /** Room for a line. By default, the width of the closest `@container`. */
  width?: string;
};

/** The largest CSS font size that never cuts a word in two. */
export function fitText(text: string, { letters, wrap, min, max, width = "100cqw" }: FitOptions) {
  const measure = (part: string) => [...part].reduce((total, letter) => total + LETTERS[letters](letter), 0);
  const whole = measure(text);
  const longestWord = Math.max(...text.split(/[\s-]+/).map(measure));
  const line = wrap === "never" || (wrap === "long" && text.length <= ONE_LINE) ? whole
    : wrap === "words" ? longestWord
    // Two lines are seldom of the same length.
    : Math.max(longestWord, whole * 0.6);
  return `clamp(${min}rem, calc(${width} / ${Math.max(line, 1).toFixed(2)}), ${max}rem)`;
}
