import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  CandidateShortlistCard,
  candidateShortlistCardLabels,
  candidateShortlistProgress,
  candidateShortlistReviewLabel,
} from "./candidate-shortlist-card";

// Fictional people only.
const PEOPLE = [
  { id: "p1", name: "Alex Example" },
  { id: "p2", name: "Sam Sample", firstName: "Sammy" },
  { id: "p3", name: "Taylor Fictional" },
];

const follows = (later: Node, earlier: Node) =>
  Boolean(earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("candidateShortlistProgress", () => {
  it("counts the decided and the left, and never more decided than people", () => {
    expect(candidateShortlistProgress(6, 1, 1)).toEqual({ total: 6, yes: 1, no: 1, decided: 2, left: 4 });
    expect(candidateShortlistProgress(2, 3, 4)).toEqual({ total: 2, yes: 2, no: 0, decided: 2, left: 0 });
    expect(candidateShortlistProgress(0)).toEqual({ total: 0, yes: 0, no: 0, decided: 0, left: 0 });
  });
});

describe("the review button's words", () => {
  it("read review, then continue with how many are left, then open once everyone is decided", () => {
    expect(candidateShortlistReviewLabel(candidateShortlistProgress(6))).toBe("Review 6 people");
    expect(candidateShortlistReviewLabel(candidateShortlistProgress(1))).toBe("Review 1 person");
    expect(candidateShortlistReviewLabel(candidateShortlistProgress(6, 1, 1))).toBe("Continue review (4 left)");
    expect(candidateShortlistReviewLabel(candidateShortlistProgress(6, 4, 2))).toBe("Open shortlist");
  });

  it("word where the review stands", () => {
    expect(candidateShortlistCardLabels.progress(candidateShortlistProgress(6))).toBe("None decided yet");
    expect(candidateShortlistCardLabels.progress(candidateShortlistProgress(6, 1, 1))).toBe("2 of 6 decided");
    expect(candidateShortlistCardLabels.progress(candidateShortlistProgress(6, 4, 2))).toBe("All 6 decided");
    expect(candidateShortlistCardLabels.yes(0)).toBe("0 yes");
    expect(candidateShortlistCardLabels.no(1)).toBe("1 no");
    expect(candidateShortlistCardLabels.names(["Alex", "Sam", "Taylor"], 0)).toBe("Alex, Sam and Taylor");
    expect(candidateShortlistCardLabels.names(["Alex"], 0)).toBe("Alex");
    expect(candidateShortlistCardLabels.names(["Alex", "Sam"], 4)).toBe("Alex, Sam and 4 more");
  });
});

describe("CandidateShortlistCard", () => {
  it("names the section by its title and shows the description, faces, names, progress and the button in order", async () => {
    const onReview = vi.fn();
    const { container } = render(
      <CandidateShortlistCard
        title="Example shortlist"
        description="Three fictional people."
        people={PEOPLE}
        decisions={{ yes: 1, no: 0 }}
        onReview={onReview}
        footer={<p>Fictional destination</p>}
      />,
    );

    const section = container.querySelector("section[data-slot='candidate-shortlist-card']")!;
    const heading = within(section as HTMLElement).getByRole("heading", { level: 2, name: "Example shortlist" });
    expect(section).toHaveAttribute("aria-labelledby", heading.id);
    // The kit's Card keeps its own slot inside the section.
    expect(section.querySelector("[data-slot='card']")).not.toBeNull();

    // No line of counts under the title: the description follows it.
    expect(section.querySelector("[data-slot='candidate-shortlist-card-counts']")).toBeNull();
    const description = screen.getByText("Three fictional people.");
    expect(follows(description, heading)).toBe(true);

    // The faces are decoration (the kit's bordered avatars, initials without a
    // photo); the names line says who is here, first names only.
    const faces = section.querySelector("[data-slot='candidate-shortlist-card-avatars']")!;
    expect(faces).toHaveAttribute("aria-hidden", "true");
    expect(faces.textContent).toBe("AESSTF");
    const names = screen.getByText("Alex, Sammy and Taylor");

    const bar = screen.getByRole("progressbar", { name: "Decided" });
    expect(bar).toHaveAttribute("aria-valuenow", "33");
    expect(bar).toHaveAttribute("aria-valuetext", "1 of 3 decided");
    // Beside the words, the Yes and No counts as the kit's badges, in words a screen reader says.
    const decisions = section.querySelector("[data-slot='candidate-shortlist-card-decisions']")!;
    expect(screen.getByText("1 of 3 decided").parentElement).toContainElement(decisions as HTMLElement);
    expect([...decisions.children].map((badge) => badge.textContent)).toEqual(["1 yes", "0 no"]);

    const button = screen.getByRole("button", { name: "Continue review (2 left)" });
    expect(follows(names, heading)).toBe(true);
    expect(follows(bar, names)).toBe(true);
    expect(follows(button, bar)).toBe(true);
    // The footer sits under the card, not in it.
    const footer = screen.getByText("Fictional destination");
    expect(section.querySelector("[data-slot='card']")!.contains(footer)).toBe(false);
    expect(follows(footer, button)).toBe(true);

    await userEvent.click(button);
    expect(onReview).toHaveBeenCalledOnce();
  });

  it("stacks at most maxAvatars faces and counts the rest", () => {
    const many = Array.from({ length: 8 }, (_, index) => ({ id: `p${index}`, name: `Person${index} Example` }));
    const { container } = render(<CandidateShortlistCard title="Example shortlist" people={many} maxAvatars={3} />);

    const stack = container.querySelector("[data-slot='candidate-shortlist-card-avatars']")!;
    expect(stack.textContent).toContain("+5");
    expect(screen.getByText("Person0, Person1, Person2 and 5 more")).toBeInTheDocument();
    // No onReview, no button.
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows the blank slate in place of the people, the progress and the footer when it holds nobody", () => {
    const { container } = render(
      <CandidateShortlistCard
        title="Example shortlist"
        people={[]}
        onReview={() => undefined}
        empty={{ title: "The fictional shortlist will appear here" }}
        footer={<p>Fictional destination</p>}
      />,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Example shortlist" })).toBeInTheDocument();
    expect(container.querySelector("[data-slot='empty-state']")?.textContent).toContain("The fictional shortlist will appear here");
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByText("Fictional destination")).toBeNull();
  });

  it("takes the host's words, heading level and button ref", () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(
      <CandidateShortlistCard
        title="Example shortlist"
        people={PEOPLE}
        decisions={{ yes: 2, no: 1 }}
        titleLevel={3}
        onReview={() => undefined}
        reviewRef={ref}
        labels={{ open: "See the fictional shortlist", yes: (count) => `${count} fictional yes` }}
      />,
    );

    expect(screen.getByRole("heading", { level: 3, name: "Example shortlist" })).toBeInTheDocument();
    expect(screen.getByText("2 fictional yes")).toBeInTheDocument();
    expect(screen.getByText("All 3 decided")).toBeInTheDocument();
    expect(ref.current).toBe(screen.getByRole("button", { name: "See the fictional shortlist" }));
  });

  it("makes each face a button that opens the review at that person, and +N one that opens it as the main button does", async () => {
    const onSelectPerson = vi.fn();
    const onReview = vi.fn();
    const many = Array.from({ length: 4 }, (_, index) => ({ id: `p${index}`, name: `Person${index} Example` }));
    render(<CandidateShortlistCard title="Example shortlist" people={many} maxAvatars={3} onReview={onReview} onSelectPerson={onSelectPerson} />);

    const group = screen.getByRole("group", { name: "People in this shortlist" });
    expect(group).not.toHaveAttribute("aria-hidden");
    const faces = within(group).getAllByRole("button");
    expect(faces.map((face) => face.getAttribute("aria-label"))).toEqual([
      "Review Person0 Example",
      "Review Person1 Example",
      "Review Person2 Example",
      "Review all, 1 more",
    ]);
    // The full name is the tooltip.
    expect(faces[1]).toHaveAttribute("title", "Person1 Example");

    await userEvent.click(faces[1]!);
    expect(onSelectPerson).toHaveBeenCalledOnce();
    expect(onSelectPerson).toHaveBeenCalledWith("p1");
    await userEvent.click(faces[3]!);
    expect(onReview).toHaveBeenCalledOnce();

    // A keyboard reaches each face in turn.
    faces[0]!.focus();
    await userEvent.tab();
    expect(faces[1]).toHaveFocus();
  });

  it("keeps the faces decoration without onSelectPerson", () => {
    const { container } = render(<CandidateShortlistCard title="Example shortlist" people={PEOPLE} onReview={() => undefined} />);
    expect(container.querySelector("[data-slot='candidate-shortlist-card-avatars']")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("shows no Yes or No badges while nobody is decided", () => {
    const { container } = render(<CandidateShortlistCard title="Example shortlist" people={PEOPLE} />);
    expect(screen.getByText("None decided yet")).toBeInTheDocument();
    expect(container.querySelector("[data-slot='candidate-shortlist-card-decisions']")).toBeNull();
  });
});
