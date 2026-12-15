import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SourcingBlockerCard, type SourcingBlockerCardProps } from "./sourcing-blocker-card";

// A fictional search only: nobody is named.

function card(overrides: Partial<SourcingBlockerCardProps> = {}) {
  return (
    <SourcingBlockerCard
      agentName="Scout"
      judged={13}
      confirmed={0}
      requirement="Fictional requirement nobody writes down"
      reason="Nobody writes that on a profile, so I can only check it by asking."
      recommended={{ id: "ask", label: "Ask on the first call" }}
      alternatives={[
        { id: "strict", label: "Keep it strict" },
        { id: "loosen", label: "Loosen it" },
        { id: "pause", label: "Pause the search" },
      ]}
      onPick={vi.fn()}
      {...overrides}
    />
  );
}

const root = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-slot='sourcing-blocker-card']")!;

describe("sourcing blocker card", () => {
  it("leads with the no, then the numbers, the requirement quoted and why", () => {
    const { container } = render(card());

    const region = screen.getByRole("region", { name: "I’ve hit a wall, so I’ve stopped until you pick a way through." });
    expect(region).toBe(root(container));
    expect(within(region).getByRole("heading", { level: 3 })).toHaveTextContent("I’ve hit a wall");
    expect(container.querySelector("[data-slot='sourcing-blocker-counts']")).toHaveTextContent(
      "13 strong people, 0 I can send you. Every one falls on the same line:",
    );
    expect(container.querySelector("blockquote")).toHaveTextContent("“Fictional requirement nobody writes down”");
    expect(region).toHaveTextContent("Nobody writes that on a profile, so I can only check it by asking.");
  });

  it("offers one recommended change, marked as the pick in words, and up to three quieter ones", () => {
    render(card({ alternatives: [1, 2, 3, 4].map((n) => ({ id: `alt-${n}`, label: `Alternative ${n}` })) }));

    const options = screen.getByRole("group", { name: "Ways through" });
    const buttons = within(options).getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual([
      "Ask on the first callScout’s pick",
      "Alternative 1",
      "Alternative 2",
      "Alternative 3",
    ]);
    // The pick is told by its mark, not by its colour alone.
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
    expect(onPick.mock.calls).toEqual([[{ id: "strict", label: "Keep it strict" }]]);
    for (const button of screen.getAllByRole("button")) expect(button).toHaveAttribute("aria-disabled", "true");
    await user.click(screen.getByRole("button", { name: /Ask on the first call/ }));
    expect(onPick).toHaveBeenCalledTimes(1);

    await act(async () => settle());
    for (const button of screen.getAllByRole("button")) expect(button).not.toHaveAttribute("aria-disabled");
  });

  it("offers the options again when the host's pick fails", async () => {
    const user = userEvent.setup();
    const onPick = vi.fn().mockRejectedValue(new Error("fictional failure"));
    render(card({ onPick }));

    await user.click(screen.getByRole("button", { name: "Pause the search" }));
    await act(async () => undefined);
    for (const button of screen.getAllByRole("button")) expect(button).not.toHaveAttribute("aria-disabled");
  });

  it("holds every option while the host says so, and takes no pick", async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    render(card({ onPick, held: true }));

    await user.click(screen.getByRole("button", { name: "Keep it strict" }));
    expect(onPick).not.toHaveBeenCalled();
  });

  it("states the blocker and offers nothing once there is nothing to pick", () => {
    const { container } = render(card({ onPick: undefined }));

    expect(root(container)).toHaveAttribute("data-answered");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(root(container)).toHaveTextContent("13 strong people");
  });

  it("words its fixed parts as the host asks, counts one person as one, and leaves out a reason it isn't given", () => {
    const { container } = render(
      card({
        judged: 1,
        reason: undefined,
        headingLevel: 2,
        labels: { headline: "Stopped, over to you.", pick: () => "Recommended", options: "Choices" },
      }),
    );

    expect(screen.getByRole("heading", { level: 2, name: "Stopped, over to you." })).toBeInTheDocument();
    expect(container.querySelector("[data-slot='sourcing-blocker-counts']")).toHaveTextContent("1 strong person, 0 I can send you.");
    expect(within(screen.getByRole("group", { name: "Choices" })).getAllByRole("button")[0]).toHaveTextContent("Recommended");
    expect(root(container)).not.toHaveTextContent("Nobody writes that");
  });
});
