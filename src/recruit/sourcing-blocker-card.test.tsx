import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SourcingBlockerCard, type SourcingBlockerCardProps } from "./sourcing-blocker-card";

// A fictional search only: nobody is named.

const HEADLINE = "Remove this must-have? It’s blocking 13 strong people.";

function card(overrides: Partial<SourcingBlockerCardProps> = {}) {
  return (
    <SourcingBlockerCard
      headline={HEADLINE}
      requirement="Fictional requirement nobody writes down"
      reason="Nobody writes that on a profile, so I can’t check it."
      recommended={{ id: "remove", label: "Remove it, send me the 13" }}
      alternatives={[{ id: "keep", label: "Keep it strict" }]}
      onPick={vi.fn()}
      {...overrides}
    />
  );
}

const root = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-slot='sourcing-blocker-card']")!;

describe("sourcing blocker card", () => {
  it("asks its question as the heading, with the requirement in its own labelled box and why under it", () => {
    const { container } = render(card());

    const region = screen.getByRole("region", { name: HEADLINE });
    expect(region).toBe(root(container));
    expect(within(region).getByRole("heading", { level: 3 })).toHaveTextContent(HEADLINE);
    const requirement = container.querySelector<HTMLElement>("[data-slot='sourcing-blocker-requirement']")!;
    expect(requirement).toHaveTextContent("Your must-have");
    expect(requirement.querySelector("blockquote")).toHaveTextContent("Fictional requirement nobody writes down");
    expect(region).toHaveTextContent("Nobody writes that on a profile, so I can’t check it.");
  });

  it("offers the recommended change first, as the primary button, with up to three alternatives beside it", () => {
    render(card({ alternatives: [1, 2, 3, 4].map((n) => ({ id: `alt-${n}`, label: `Alternative ${n}` })) }));

    const options = screen.getByRole("group", { name: "Your answer" });
    const buttons = within(options).getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual([
      "Remove it, send me the 13",
      "Alternative 1",
      "Alternative 2",
      "Alternative 3",
    ]);
    // The recommended one is told by its place and its mark, not by its colour alone.
    expect(buttons[0]).toHaveAttribute("data-recommended");
    expect(buttons.slice(1).every((button) => !button.hasAttribute("data-recommended"))).toBe(true);
    for (const button of buttons) expect(button).toHaveAttribute("type", "button");
  });

  it("hands the host the option picked, and holds every option while the host works on it", async () => {
    const user = userEvent.setup();
    let settle: () => void = () => undefined;
    const onPick = vi.fn().mockReturnValue(new Promise<void>((done) => { settle = done; }));
    render(card({ onPick }));

    await user.click(screen.getByRole("button", { name: "Keep it strict" }));
    expect(onPick.mock.calls).toEqual([[{ id: "keep", label: "Keep it strict" }]]);
    for (const button of screen.getAllByRole("button")) expect(button).toHaveAttribute("aria-disabled", "true");
    await user.click(screen.getByRole("button", { name: "Remove it, send me the 13" }));
    expect(onPick).toHaveBeenCalledTimes(1);

    await act(async () => settle());
    for (const button of screen.getAllByRole("button")) expect(button).not.toHaveAttribute("aria-disabled");
  });

  it("offers the options again when the host's pick fails, and takes none while the host holds it", async () => {
    const user = userEvent.setup();
    const onPick = vi.fn().mockRejectedValue(new Error("fictional failure"));
    const { rerender } = render(card({ onPick }));

    await user.click(screen.getByRole("button", { name: "Keep it strict" }));
    await act(async () => undefined);
    for (const button of screen.getAllByRole("button")) expect(button).not.toHaveAttribute("aria-disabled");

    rerender(card({ onPick, held: true }));
    await user.click(screen.getByRole("button", { name: "Keep it strict" }));
    expect(onPick).toHaveBeenCalledTimes(1);
  });

  it("states the blocker and offers nothing once there is nothing to pick", () => {
    const { container } = render(card({ onPick: undefined }));

    expect(root(container)).toHaveAttribute("data-answered");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(root(container)).toHaveTextContent(HEADLINE);
  });

  it("gives way to one line saying what was done, with Undo while the host can take it back", async () => {
    const user = userEvent.setup();
    let settle: () => void = () => undefined;
    const onUndo = vi.fn().mockReturnValue(new Promise<void>((done) => { settle = done; }));
    const { container, rerender } = render(card({ resolution: { label: "Must-have removed", onUndo } }));

    expect(root(container)).toHaveAttribute("data-resolved");
    expect(root(container)).toHaveTextContent("Must-have removed");
    // The question and its options are gone.
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Undo"]);

    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Undo" })).toHaveAttribute("aria-disabled", "true");
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    await act(async () => settle());
    expect(screen.getByRole("button", { name: "Undo" })).not.toHaveAttribute("aria-disabled");

    // Nothing to take back: the line alone.
    rerender(card({ resolution: { label: "Kept as a must-have" } }));
    expect(root(container)).toHaveTextContent("Kept as a must-have");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("words its fixed parts as the host asks, and leaves out a reason it isn't given", () => {
    const { container } = render(
      card({ reason: undefined, headingLevel: 2, labels: { requirement: "The requirement", options: "Choices" } }),
    );

    expect(screen.getByRole("heading", { level: 2, name: HEADLINE })).toBeInTheDocument();
    expect(container.querySelector("[data-slot='sourcing-blocker-requirement']")).toHaveTextContent("The requirement");
    expect(screen.getByRole("group", { name: "Choices" })).toBeInTheDocument();
    expect(root(container)).not.toHaveTextContent("Nobody writes that");
  });
});
