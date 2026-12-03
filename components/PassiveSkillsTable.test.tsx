// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { passives } from "../lib/passives";
import PassiveSkillsTable from "./PassiveSkillsTable";

afterEach(cleanup);

const rowNames = () =>
  within(screen.getByTestId("passive-table"))
    .getAllByRole("rowheader")
    .map((th) => th.textContent);

describe("PassiveSkillsTable", () => {
  it("renders every passive, best tier first", () => {
    render(<PassiveSkillsTable />);
    const names = rowNames();
    expect(names).toHaveLength(passives.length);
    expect(names[0]).toBe(passives[0].name);
  });

  it("searches names and effects", async () => {
    const user = userEvent.setup();
    render(<PassiveSkillsTable />);
    await user.type(screen.getByRole("searchbox"), "work speed +75");
    expect(rowNames()).toEqual(["Remarkable Craftsmanship"]);
  });

  it("filters by tier chip and category together", async () => {
    const user = userEvent.setup();
    render(<PassiveSkillsTable />);
    await user.click(screen.getByRole("button", { name: "Diamond" }));
    await user.selectOptions(screen.getByLabelText("Category"), "movement");
    const expected = passives.filter((p) => p.tier === "diamond" && p.category === "movement").map((p) => p.name);
    expect(expected.length).toBeGreaterThan(0);
    expect(rowNames()).toEqual(expected);
    expect(screen.getByTestId("passive-count").textContent).toContain(`${expected.length} of ${passives.length}`);
  });

  it("links natural passives to the Pal pages", () => {
    render(<PassiveSkillsTable />);
    const row = document.getElementById("legend")!;
    expect(within(row).getByRole("link", { name: "Jetragon" }).getAttribute("href")).toMatch(/^\/pals\/jetragon\/?$/);
  });
});
