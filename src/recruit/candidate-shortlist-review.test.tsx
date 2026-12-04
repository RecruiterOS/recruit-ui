import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { candidateShortlistProgress } from "./candidate-shortlist-card";
import {
  CandidateShortlistQueue,
  CandidateShortlistReview,
  CandidateShortlistReviewSummary,
} from "./candidate-shortlist-review";

// Fictional people only.
const ITEMS = [
  { id: "p1", name: "Alex Example", headline: "Fictional Engineer, Example Labs", grade: <span>A</span>, decision: "yes" as const },
  { id: "p2", name: "Sam Sample", headline: "Sample Designer, Sample Co", decision: "no" as const },
  { id: "p3", name: "Taylor Fictional", headline: "Fictional Lead, Fiction Inc" },
];

const follows = (later: Node, earlier: Node) =>
  Boolean(earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("CandidateShortlistReview", () => {
  it("draws the header, the list beside the detail, and the detail's alert, content and footer in order", async () => {
    const onBack = vi.fn();
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    const { container } = render(
      <CandidateShortlistReview
        title="Example shortlist"
        subtitle="Fictional Engineer, Example City"
        titleLevel={1}
        progress={candidateShortlistProgress(6, 1, 1)}
        onBack={onBack}
        onPrevious={onPrevious}
        onNext={onNext}
        list={<p>Fictional list</p>}
        alert={<p role="alert">That fictional decision didn't save.</p>}
        footer={<button type="button">Decide later</button>}
        detailLabel="Alex Example"
        labels={{ back: "Back to the example" }}
      >
        <p>Fictional card</p>
      </CandidateShortlistReview>,
    );

    const root = container.querySelector("[data-slot='candidate-shortlist-review']")!;
    const header = root.querySelector("[data-slot='candidate-shortlist-review-header']")!;
    const heading = within(header as HTMLElement).getByRole("heading", { level: 1, name: "Example shortlist" });
    expect(within(header as HTMLElement).getByText("Fictional Engineer, Example City")).toBeInTheDocument();
    // Beside the bar, at a desktop's width.
    expect(within(header as HTMLElement).getAllByText("2 of 6 decided")).toHaveLength(1);
    const bar = within(header as HTMLElement).getByRole("progressbar", { name: "Decided" });
    expect(bar).toHaveAttribute("aria-valuenow", "33");

    const back = within(header as HTMLElement).getByRole("button", { name: "Back to the example" });
    expect(follows(heading, back)).toBe(true);

    const list = root.querySelector("[data-slot='candidate-shortlist-review-list']")!;
    expect(list.textContent).toBe("Fictional list");

    const detail = screen.getByRole("region", { name: "Alex Example" });
    expect(detail).toHaveAttribute("data-slot", "candidate-shortlist-review-detail");
    const alert = within(detail).getByRole("alert");
    const card = within(detail).getByText("Fictional card");
    const later = within(detail).getByRole("button", { name: "Decide later" });
    expect(follows(card, alert)).toBe(true);
    expect(follows(later, card)).toBe(true);

    await userEvent.click(back);
    await userEvent.click(screen.getByRole("button", { name: "Previous person" }));
    await userEvent.click(screen.getByRole("button", { name: "Next person" }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(onPrevious).toHaveBeenCalledOnce();
    expect(onNext).toHaveBeenCalledOnce();
  });

  it("on a phone, draws no list, the way back as its arrow alone, and how many are decided under the title", () => {
    const width = window.innerWidth;
    window.innerWidth = 390;
    try {
      const { container } = render(
        <CandidateShortlistReview
          title="Example shortlist"
          subtitle="Fictional Engineer, Example City"
          progress={candidateShortlistProgress(6, 1, 1)}
          onBack={() => undefined}
          list={<p>Fictional list</p>}
          labels={{ back: "Back to the example" }}
        >
          <p>Fictional card</p>
        </CandidateShortlistReview>,
      );

      expect(container.querySelector("[data-slot='candidate-shortlist-review-list']")).toBeNull();
      expect(screen.queryByText("Fictional list")).toBeNull();
      expect(screen.getByRole("button", { name: "Back to the example" }).textContent).toBe("");
      expect(screen.getByText("2 of 6 decided")).toBeInTheDocument();
      expect(screen.queryByText("Fictional Engineer, Example City")).toBeNull();
      expect(screen.queryByRole("progressbar")).toBeNull();
      expect(screen.getByText("Fictional card")).toBeInTheDocument();
    } finally {
      window.innerWidth = width;
    }
  });

  it("disables previous and next that the host doesn't wire, and draws no list it isn't given", () => {
    const { container } = render(
      <CandidateShortlistReview title="Example shortlist" progress={candidateShortlistProgress(1)} onBack={() => undefined}>
        <p>Fictional card</p>
      </CandidateShortlistReview>,
    );

    expect(screen.getByRole("button", { name: "Previous person" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next person" })).toBeDisabled();
    expect(screen.getByRole("heading", { level: 2, name: "Example shortlist" })).toBeInTheDocument();
    expect(container.querySelector("[data-slot='candidate-shortlist-review-list']")).toBeNull();
  });

  it("takes focus as it first shows with autoFocus, and only then", () => {
    const view = (key: string) => (
      <CandidateShortlistReview title="Example shortlist" progress={candidateShortlistProgress(2)} onBack={() => undefined} onNext={() => undefined} detailKey={key} detailLabel={key} autoFocus>
        <p>Fictional card</p>
      </CandidateShortlistReview>
    );
    const { rerender } = render(view("Alex"));
    expect(screen.getByRole("region", { name: "Alex" })).toHaveFocus();
    const next = screen.getByRole("button", { name: "Next person" });
    next.focus();
    rerender(view("Sam"));
    expect(next).toHaveFocus();
  });

  it("brings the detail back to its top for a new person, and takes focus that was in it", () => {
    const view = (key: string) => (
      <CandidateShortlistReview title="Example shortlist" progress={candidateShortlistProgress(3)} onBack={() => undefined} onNext={() => undefined} detailKey={key} detailLabel={key}>
        <button type="button">Yes for {key}</button>
      </CandidateShortlistReview>
    );
    const { rerender } = render(view("Alex"));
    const detail = screen.getByRole("region", { name: "Alex" });
    // Nothing moves on the first draw.
    expect(detail).not.toHaveFocus();

    detail.scrollTop = 120;
    screen.getByRole("button", { name: "Yes for Alex" }).focus();
    rerender(view("Sam"));
    expect(detail.scrollTop).toBe(0);
    expect(screen.getByRole("region", { name: "Sam" })).toHaveFocus();

    // Focus in the header stays where it is, so next can be pressed again.
    const next = screen.getByRole("button", { name: "Next person" });
    next.focus();
    rerender(view("Taylor"));
    expect(next).toHaveFocus();
  });
});

describe("CandidateShortlistQueue", () => {
  it("lists each person as a row with their headline, grade and answer, and marks the chosen one", async () => {
    const onSelect = vi.fn();
    render(<CandidateShortlistQueue items={ITEMS} selectedId="p3" onSelect={onSelect} />);

    const nav = screen.getByRole("navigation", { name: "People in this shortlist" });
    // Each row is the kit's interactive card, a button, in a list.
    expect(within(nav).getAllByRole("listitem")).toHaveLength(3);
    const rows = within(nav).getAllByRole("button");
    expect(rows.map((row) => row.textContent)).toEqual([
      "Alex ExampleFictional Engineer, Example LabsAYes",
      "Sam SampleSample Designer, Sample CoNo",
      "Taylor FictionalFictional Lead, Fiction Inc",
    ]);
    expect(rows[2]).toHaveAttribute("aria-current", "true");
    expect(rows[0]).not.toHaveAttribute("aria-current");

    await userEvent.click(rows[1]!);
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith("p2");
  });
});

describe("CandidateShortlistReviewSummary", () => {
  it("says everyone is decided, lists the Yes and the No with their reasons, and offers the way back", async () => {
    const onBack = vi.fn();
    const onReviewAgain = vi.fn();
    const { container } = render(
      <CandidateShortlistReviewSummary
        yes={[{ id: "p1", name: "Alex Example", reason: "Fictional strong fit" }, { id: "p3", name: "Taylor Fictional" }]}
        no={[{ id: "p2", name: "Sam Sample", reason: "Fictional wrong industry" }]}
        onBack={onBack}
        onReviewAgain={onReviewAgain}
        labels={{ back: "Back to the example" }}
      />,
    );

    expect(container.firstElementChild).toHaveAttribute("data-slot", "candidate-shortlist-review-summary");
    expect(screen.getByRole("heading", { level: 2, name: "All 3 decided" })).toBeInTheDocument();
    expect(screen.getByText("You said yes to 2 and no to 1.")).toBeInTheDocument();

    const yes = screen.getByRole("heading", { level: 3, name: "Yes (2)" }).parentElement!;
    expect(within(yes).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Alex ExampleFictional strong fit",
      "Taylor FictionalNo reason given",
    ]);
    const no = screen.getByRole("heading", { level: 3, name: "No (1)" }).parentElement!;
    expect(within(no).getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Sam SampleFictional wrong industry"]);

    await userEvent.click(screen.getByRole("button", { name: "Back to the example" }));
    await userEvent.click(screen.getByRole("button", { name: "Look through them again" }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(onReviewAgain).toHaveBeenCalledOnce();
  });

  it("puts its columns one level under its heading, and leaves out the second button it isn't given", () => {
    render(<CandidateShortlistReviewSummary titleLevel={3} yes={[]} no={[{ id: "p2", name: "Sam Sample" }]} onBack={() => undefined} />);

    expect(screen.getByRole("heading", { level: 3, name: "All 1 decided" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 4, name: "Yes (0)" })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
