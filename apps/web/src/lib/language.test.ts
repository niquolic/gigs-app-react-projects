import { expect, it } from "vitest";
import { browserLanguage } from "./language";

it.each([
  ["fr-FR,fr;q=0.9,en;q=0.8", "fr"],
  ["en-US,en;q=0.9,fr;q=0.8", "en"],
  ["en;q=0.5, fr-CA;q=0.9", "fr"],
  ["de-DE,de;q=0.9,fr;q=0.4", "fr"],
  ["fr;q=0,de", "en"],
  ["de-DE,de;q=0.9", "en"],
  ["*", "en"],
  ["", "fr"],
  [null, "fr"],
])("chooses the language for %s", (accepted, language) => {
  expect(browserLanguage(accepted)).toBe(language);
});
