import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MemoryCard } from "./memory-card";

describe("MemoryCard", () => {
  it("draws the memory's words, where they came from, its badges in order, then the host's link and controls", () => {
    const { container } = render(
      <MemoryCard
        id="fictional-memory"
        text="Fictional roles are always remote."
        source="From the fictional kickoff notes"
        badges={["Preference", "Example Co", "Added by you"]}
        link={<a href="/fictional-search">Fictional search</a>}
        actions={<><button type="button">Delete</button><button type="button">Edit</button></>}
      />,
    );
    const card = container.querySelector("[data-memory-card]")!;
    // The kit Card itself, with the kit's own slot: themes and hosts select on it.
    expect(card).toHaveAttribute("data-slot", "card");
    expect(card).toHaveAttribute("id", "fictional-memory");
    expect(card).toHaveClass("w-full");
    expect(card).toHaveTextContent("Fictional roles are always remote.");
    expect(screen.getByText("From the fictional kickoff notes")).toHaveClass("text-muted-foreground");
    const marks = card.querySelector("[data-slot='memory-card-badges']")!;
    expect([...marks.children].map((child) => child.textContent)).toEqual(["Preference", "Example Co", "Added by you", "Fictional search"]);
    // The controls close the card, after its words.
    const buttons = within(card as HTMLElement).getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(["Delete", "Edit"]);
    expect(marks.compareDocumentPosition(buttons[0]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("is a memory to read with nothing else given: no source, no badge row and no footer", () => {
    const { container } = render(<MemoryCard text="Fictional rule." />);
    const card = container.querySelector("[data-memory-card]")!;
    expect(card.querySelector("[data-slot='memory-card-badges']")).toBeNull();
    expect(within(card as HTMLElement).queryByRole("button")).toBeNull();
    expect(card.children).toHaveLength(1);
  });
});
