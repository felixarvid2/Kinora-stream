// When what a page needs cannot be loaded, the page says why and offers to
// try again, and trying again works. (Vitest itself fails on an error nobody
// caught.)

import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setLanguage, t } from "@/i18n";
import { answerWith } from "@/services/mock";
import { matches, patterns, renderApp, resetStores } from "@/test/app";

const CASES: [string, string][] = [
  ["/player", "player_state"],
  ["/settings", "get_settings"],
  ["/settings/about", "app_info"],
];

beforeEach(resetStores);
afterEach(() => setLanguage("en"));

describe("a page that cannot be loaded", () => {
  it("is tested for every address the app has", () => {
    // Streams talks to an HTTP add-on rather than a Tauri command; its offline
    // and retry states are covered in Streams.test.tsx.
    const untested = patterns.filter((p) => p !== "/" && p !== "/*" && !CASES.some(([path]) => matches(p, path)));
    // The player page and the settings tabs are in the list by address.
    expect(untested).toEqual([]);
  });

  for (const language of ["en", "sv"] as const) {
    it.each(CASES)(`says why and can try again (${language}): %s, %s`, async (path, command) => {
      setLanguage(language);
      answerWith(command, () => {
        throw { kind: "internal", message: "the disk is on fire" };
      });
      renderApp(path);
      const main = screen.getByRole("main");
      const text = await within(main).findByText("the disk is on fire");
      const box = text.closest("div.rounded-2xl") as HTMLElement;
      const retry = within(box).getByRole("button", { name: t("Try again") });
      expect(main.querySelectorAll("h1")).toHaveLength(1);

      // Still failing: the message stays.
      await userEvent.click(retry);
      await within(main).findByText("the disk is on fire");

      answerWith(command, null);
      await userEvent.click(within(main).getByRole("button", { name: t("Try again") }));
      await waitFor(() => expect(within(main).queryByText("the disk is on fire")).not.toBeInTheDocument());
      expect(within(main).queryByRole("button", { name: t("Try again") })).not.toBeInTheDocument();
      expect(main.querySelectorAll("h1")).toHaveLength(1);
    });
  }
});
