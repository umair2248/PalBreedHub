// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import MutationCalculator from "./MutationCalculator";

afterEach(cleanup);

describe("MutationCalculator", () => {
  it("starts with a normal cake and 50 eggs", () => {
    render(<MutationCalculator />);
    // 1 - 0.99^50 = 39.5%
    expect(screen.getByTestId("mutation-chance").textContent).toBe("39.5%");
    expect(screen.getByTestId("mutation-expected").textContent).toBe("0.5");
  });

  it("updates for the Extravagant Vegetable Cake and more farms", async () => {
    const user = userEvent.setup();
    render(<MutationCalculator />);
    await user.click(screen.getByRole("radio", { name: /Extravagant Vegetable Cake/ }));
    const farms = screen.getByRole("spinbutton", { name: "Breeding Farms" });
    await user.clear(farms);
    await user.type(farms, "2");
    // 100 eggs at 3%: 1 - 0.97^100 = 95.2%
    expect(screen.getByTestId("mutation-chance").textContent).toBe("95.2%");
    expect(screen.getByTestId("mutation-expected").textContent).toBe("3");
  });

  it("accepts a custom chance", async () => {
    const user = userEvent.setup();
    render(<MutationCalculator />);
    await user.click(screen.getByRole("radio", { name: /Custom chance/ }));
    const custom = screen.getByRole("spinbutton", { name: /Mutation chance per egg/ });
    await user.clear(custom);
    await user.type(custom, "10");
    // 1 - 0.9^50 = 99.48%
    expect(screen.getByTestId("mutation-chance").textContent).toBe("99.5%");
  });
});
