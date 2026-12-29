/** Keeps the answer of a call. A failure is forgotten, so that it can be tried again. */
export function once<T>(load: () => Promise<T>) {
  let answer: Promise<T> | null = null;
  return () => answer ??= load().catch((cause) => { answer = null; throw cause; });
}
