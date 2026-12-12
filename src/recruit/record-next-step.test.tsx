import { render, screen } from "@testing-library/react";
import { Mail } from "lucide-react";
import { describe, expect, it } from "vitest";

import { RecordNextStep } from "./record-next-step";

// Fictional steps only.

const root = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-slot='record-next-step']")!;
const hidden = (container: HTMLElement) => container.querySelector(".sr-only")?.textContent ?? null;

describe("record next step", () => {
  it("says a step to do now with heavier words, and a word for its urgency a screen reader hears first", () => {
    const { container } = render(<RecordNextStep step="Call now: opened the link 2h ago" urgency="now" />);

    const step = root(container);
    expect(step).toHaveAttribute("data-urgency", "now");
    expect(step).toHaveTextContent("Act now: Call now: opened the link 2h ago");
    expect(hidden(container)).toBe("Act now: ");
    expect(screen.getByText("Call now: opened the link 2h ago")).toHaveClass("font-semibold");
  });

  it("marks an overdue step for a screen reader, and leaves a step that says it all alone", () => {
    const { container, rerender } = render(<RecordNextStep step="Send the follow-up email" urgency="overdue" />);
    expect(hidden(container)).toBe("Overdue: ");

    rerender(<RecordNextStep step="Waiting for a reply" urgency="waiting" />);
    expect(root(container)).toHaveAttribute("data-urgency", "waiting");
    expect(hidden(container)).toBeNull();
    // A step that waits on someone else is quiet, not emphasised.
    expect(screen.getByText("Waiting for a reply")).not.toHaveClass("font-semibold");

    rerender(<RecordNextStep step="Research the team" />);
    expect(root(container)).toHaveAttribute("data-urgency", "none");
    expect(hidden(container)).toBeNull();
  });

  it("shows when a step is due after it, as a time element when the host gives the date", () => {
    const { container } = render(
      <RecordNextStep step="Email" due="Thu 10:00" dueDateTime="2026-12-03T10:00:00Z" urgency="due" />,
    );

    const due = screen.getByText("Thu 10:00");
    expect(due.tagName).toBe("TIME");
    expect(due).toHaveAttribute("datetime", "2026-12-03T10:00:00Z");
    expect(root(container)).toHaveTextContent("Email · Thu 10:00");
  });

  it("takes the host's words for each urgency, and an empty word reads nothing", () => {
    const { container, rerender } = render(
      <RecordNextStep step="Call Alex Sample" urgency="now" labels={{ urgency: { now: "Hot" } }} />,
    );
    expect(hidden(container)).toBe("Hot: ");

    rerender(<RecordNextStep step="Call Alex Sample" urgency="now" labels={{ urgency: { now: "" } }} />);
    expect(hidden(container)).toBeNull();
  });

  it("is a span holding only spans inside a button, and keeps the host's control at its end", () => {
    const { container, rerender } = render(
      <button type="button">
        <RecordNextStep as="span" step="Email" due="Thu 10:00" icon={Mail} />
      </button>,
    );

    const step = root(container);
    expect(step.tagName).toBe("SPAN");
    // A button holds phrasing content only.
    expect(step.querySelector("div, p")).toBeNull();

    rerender(<RecordNextStep step="Email" size="default" action={<button type="button">Reschedule</button>} />);
    expect(root(container).tagName).toBe("DIV");
    expect(root(container).lastElementChild).toContainElement(screen.getByRole("button", { name: "Reschedule" }));
    // A detail pane's step wraps; a card's is one truncated line.
    expect(screen.getByText("Email")).not.toHaveClass("truncate");
  });

  it("sets a detail pane's glyph on the first line of the step, whatever the line's height", () => {
    const { container, rerender } = render(<RecordNextStep step="Call about the offer, then send the terms" urgency="now" size="default" />);

    // The glyph's box is one line of the step's own type tall, with the glyph in its middle.
    const box = container.querySelector<HTMLElement>('[data-slot="record-next-step-glyph"]')!;
    const words = screen.getByText("Call about the offer, then send the terms");
    expect(box).toHaveClass("inline-flex", "h-[1lh]", "items-center", "shrink-0");
    for (const type of ["text-sm", "leading-relaxed"]) {
      expect(words).toHaveClass(type);
      expect(box).toHaveClass(type);
    }
    expect(box.querySelector("svg")).not.toBeNull();
    // Inside a button it is still phrasing content.
    expect(box.tagName).toBe("SPAN");

    // A card's one line centres its glyph itself, with no box.
    rerender(<RecordNextStep step="Call about the offer" urgency="now" />);
    expect(container.querySelector('[data-slot="record-next-step-glyph"]')).toBeNull();
    expect(root(container)).toHaveClass("items-center");
  });
});
