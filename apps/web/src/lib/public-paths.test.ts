import { expect, it } from "vitest";
import { localizedPath, PRIVATE_PATHS, PUBLIC_PATHS, readAddress } from "./public-paths";

it("goes from one language to the other and back, for every public page", () => {
  for (const path of PUBLIC_PATHS) {
    const english = localizedPath(path, "en");
    expect(english).toMatch(/^\/en(\/|$)/);
    expect(readAddress(english)).toEqual({ path, language: "en" });
    expect(localizedPath(path, "fr")).toBe(path);
  }
});

it("only lets a French address choose the language", () => {
  expect(readAddress("/carnet-de-concerts").language).toBe("fr");
  expect(readAddress("/").language).toBeUndefined();
  expect(readAddress("/legal/terms").language).toBeUndefined();
});

it("leaves the other pages alone", () => {
  for (const path of [...PRIVATE_PATHS, "/en/dashboard", "/en/u/alice", "/english"]) {
    expect(readAddress(path)).toEqual({ path });
    expect(localizedPath(path, "en")).toBe(path);
  }
});
