// A page with nothing to show says so and says what to do, in both languages.

import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setLanguage, t } from "@/i18n";
import { matches, patterns, renderApp, resetStores } from "@/test/app";
import { backend } from "@/services/backend";

interface Case {
  path: string;
  /** What is there before the page opens. */
  given?: () => Promise<unknown>;
  title: string;
  /** What to do about it (the start of it, up to a placeholder). */
  text: string;
}

const CASES: Case[] = [
  { path: "/player", title: "Nothing is playing", text: "Choose a film or episode in Open Streams." },
  {
    path: "/",
    given: () => backend.installBundledPlugin(),
    title: "No films in the catalog",
    text: "The add-on's catalog is empty right now.",
  },
];

beforeEach(resetStores);
afterEach(() => {
  setLanguage("en");
  vi.unstubAllGlobals();
});

describe("a page with nothing to show", () => {
  it("is tested for every address the app has", () => {
    // Settings always has content and unknown addresses redirect to Streams.
    const untested = patterns.filter((p) => p !== "/*" && !p.startsWith("/settings") && !CASES.some((c) => matches(p, c.path)));
    expect(untested).toEqual([]);
  });

  for (const language of ["en", "sv"] as const) {
    it.each(CASES)(`says what to do (${language}): $path, $title`, async ({ path, given, title, text }) => {
      await given?.();
      setLanguage(language);
      renderApp(path);
      const main = screen.getByRole("main");
      const heading = await within(main).findByRole("heading", { name: t(title) });
      const shown = () => heading.parentElement!.textContent!.replace(/\s+/g, " ");
      const parts = t(text).split(/\{\w+\}/);
      await waitFor(() => parts.forEach((part) => expect(shown()).toContain(part)));
      if (language === "sv") {
        expect(t(title)).not.toBe(title);
        expect(t(text)).not.toBe(text);
      }
    });
  }
});
