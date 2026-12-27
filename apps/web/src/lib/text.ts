/** Key that ignores case, accents and outer spaces, to compare names. */
export const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
