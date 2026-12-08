import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { candidateShortlistProgress } from "./candidate-shortlist-card";
import {
  CandidateShortlistQueue,
  CandidateShortlistReview,
  CandidateShortlistReviewActions,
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
    // Over the bar, at a desktop's width: the words, then the bar under them, in one column.
    const words = within(header as HTMLElement).getAllByText("2 of 6 decided");
    expect(words).toHaveLength(1);
    const bar = within(header as HTMLElement).getByRole("progressbar", { name: "Decided" });
    expect(bar).toHaveAttribute("aria-valuenow", "33");
    expect(bar.parentElement).toBe(words[0]!.parentElement);
    expect(bar.parentElement).toHaveClass("flex-col");
    expect(follows(bar, words[0]!)).toBe(true);
    // The progress is one of the header row's own items, sized by the row and
    // allowed to give way, so it never spills over the previous and next buttons.
    const progress = header.querySelector("[data-slot='candidate-shortlist-review-progress']")!;
    expect(progress.parentElement).toBe(header);
    expect(progress).toContainElement(bar);
    expect(progress).toHaveClass("min-w-0", "overflow-hidden");
    expect(progress).not.toHaveClass("shrink-0");

    const back = within(header as HTMLElement).getByRole("button", { name: "Back to the example" });
    expect(follows(heading, back)).toBe(true);

    const list = root.querySelector("[data-slot='candidate-shortlist-review-list']")!;
    expect(list.textContent).toBe("Fictional list");

    const detail = screen.getByRole("region", { name: "Alex Example" });
    expect(detail).toHaveAttribute("data-slot", "candidate-shortlist-review-detail");
    // The kit's muted surface behind the card, and a new person comes in with
    // the kit's soft rise, unless reduced motion is asked for.
    expect(detail).toHaveClass("bg-muted/40");
    expect(detail.firstElementChild?.firstElementChild).toHaveClass("motion-safe:animate-soft-rise");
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

  it("draws the host's actions in the header, after the progress and before previous and next, and nothing while there are none", () => {
    const { container, rerender } = render(
      <CandidateShortlistReview title="Example shortlist" progress={candidateShortlistProgress(3)} onBack={() => undefined} actions={<button type="button">Yes</button>}>
        <p>Fictional card</p>
      </CandidateShortlistReview>,
    );
    const header = container.querySelector("[data-slot='candidate-shortlist-review-header']")!;
    const actions = header.querySelector("[data-slot='candidate-shortlist-review-actions']")!;
    expect(actions.parentElement).toBe(header);
    const yes = within(actions as HTMLElement).getByRole("button", { name: "Yes" });
    expect(follows(yes, within(header as HTMLElement).getByRole("progressbar"))).toBe(true);
    expect(follows(screen.getByRole("button", { name: "Previous person" }), yes)).toBe(true);
    // A row of its own under the header until the review is wide enough, and gone while empty.
    expect(actions).toHaveClass("order-last", "basis-full", "empty:hidden", "@5xl/shortlist-review:order-none", "@5xl/shortlist-review:basis-auto");
    expect(container.querySelector("[data-slot='candidate-shortlist-review']")).toHaveClass("@container/shortlist-review");

    rerender(
      <CandidateShortlistReview title="Example shortlist" progress={candidateShortlistProgress(3)} onBack={() => undefined}>
        <p>Fictional card</p>
      </CandidateShortlistReview>,
    );
    expect(header.querySelector("[data-slot='candidate-shortlist-review-actions']")).toBeEmptyDOMElement();
  });

  it("puts CandidateShortlistReviewActions drawn under the detail in the header, and their clicks reach the host", async () => {
    const onYes = vi.fn();
    const onDetailClick = vi.fn();
    const { container } = render(
      <CandidateShortlistReview title="Example shortlist" progress={candidateShortlistProgress(3)} onBack={() => undefined} detailLabel="Alex Example">
        <div onClick={onDetailClick}>
          <p>Fictional card</p>
        </div>
        <CandidateShortlistReviewActions>
          <button type="button" onClick={onYes}>Yes</button>
        </CandidateShortlistReviewActions>
      </CandidateShortlistReview>,
    );
    const actions = container.querySelector("[data-slot='candidate-shortlist-review-actions']")!;
    const yes = within(actions as HTMLElement).getByRole("button", { name: "Yes" });
    expect(within(screen.getByRole("region", { name: "Alex Example" })).queryByRole("button", { name: "Yes" })).toBeNull();
    await userEvent.click(yes);
    expect(onYes).toHaveBeenCalledOnce();
    // Drawn beside the card, a click on it never reaches the card.
    expect(onDetailClick).not.toHaveBeenCalled();
  });

  it("draws CandidateShortlistReviewActions in place outside a review", () => {
    render(
      <section aria-label="Elsewhere">
        <CandidateShortlistReviewActions>
          <button type="button">Yes</button>
        </CandidateShortlistReviewActions>
      </section>,
    );
    expect(within(screen.getByRole("region", { name: "Elsewhere" })).getByRole("button", { name: "Yes" })).toBeInTheDocument();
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

describe("CandidateShortlistReview, swiped on a phone", () => {
  let width = 0;
  beforeEach(() => {
    width = window.innerWidth;
    window.innerWidth = 390;
  });
  afterEach(() => {
    window.innerWidth = width;
    vi.restoreAllMocks();
    document.querySelectorAll("[data-test-dialog]").forEach((node) => node.remove());
  });

  function review(overrides: Partial<Parameters<typeof CandidateShortlistReview>[0]> = {}) {
    const onNext = vi.fn();
    const onPrevious = vi.fn();
    render(
      <CandidateShortlistReview title="Example shortlist" progress={candidateShortlistProgress(3)} onBack={() => undefined}
        onNext={onNext} onPrevious={onPrevious} detailLabel="Alex Example" {...overrides}>
        <p>Fictional card</p>
        <button type="button">Fictional Yes</button>
      </CandidateShortlistReview>,
    );
    return { onNext, onPrevious, detail: screen.getByRole("region", { name: "Alex Example" }) };
  }

  function swipe(target: Element, from: [number, number], to: [number, number], fingers = 1) {
    const touches = Array.from({ length: fingers }, (_, index) => ({ clientX: from[0] + index * 40, clientY: from[1], identifier: index, target }));
    fireEvent.touchStart(target, { touches, changedTouches: touches });
    fireEvent.touchEnd(target, { touches: [], changedTouches: [{ clientX: to[0], clientY: to[1], identifier: 0, target }] });
  }

  it("moves to the next person on a swipe left and the previous on a swipe right", () => {
    const { onNext, onPrevious, detail } = review();
    // Sideways moves are the page's here, so a browser's back gesture can't take one; vertical scrolling stays native.
    expect(detail).toHaveClass("touch-pan-y");
    swipe(screen.getByText("Fictional card"), [300, 400], [180, 410]);
    expect(onNext).toHaveBeenCalledOnce();
    swipe(screen.getByText("Fictional card"), [100, 400], [260, 390]);
    expect(onPrevious).toHaveBeenCalledOnce();
    expect(detail).toBeInTheDocument();
  });

  it("leaves a short or mostly vertical move, a pinch and a touch on a control alone", () => {
    const { onNext, onPrevious } = review();
    const card = screen.getByText("Fictional card");
    swipe(card, [300, 400], [270, 400]);
    swipe(card, [300, 400], [220, 560]);
    swipe(card, [300, 400], [150, 400], 2);
    swipe(screen.getByRole("button", { name: "Fictional Yes" }), [300, 400], [150, 400]);
    expect(onNext).not.toHaveBeenCalled();
    expect(onPrevious).not.toHaveBeenCalled();
  });

  it("does nothing while a dialog is open or text is selected", () => {
    const { onNext } = review();
    const card = screen.getByText("Fictional card");
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("data-state", "open");
    dialog.setAttribute("data-test-dialog", "");
    document.body.append(dialog);
    swipe(card, [300, 400], [150, 400]);
    dialog.remove();

    vi.spyOn(window, "getSelection").mockReturnValue({ toString: () => "Fictional" } as Selection);
    swipe(card, [300, 400], [150, 400]);
    expect(onNext).not.toHaveBeenCalled();
  });

  it("is off with swipe={false}", () => {
    const { onNext } = review({ swipe: false });
    swipe(screen.getByText("Fictional card"), [300, 400], [150, 400]);
    expect(onNext).not.toHaveBeenCalled();
  });

  it("isn't there at a desktop's width", () => {
    window.innerWidth = 1024;
    const { onNext, detail } = review();
    expect(detail).not.toHaveClass("touch-pan-y");
    swipe(screen.getByText("Fictional card"), [300, 400], [150, 400]);
    expect(onNext).not.toHaveBeenCalled();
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

describe("CandidateShortlistQueue, covers", () => {
  it("wears each person's cover over their row: the host's own, the stock banner without one, and none for null", () => {
    render(
      <CandidateShortlistQueue
        selectedId="p1"
        onSelect={() => undefined}
        items={[
          { id: "p1", name: "Alex Example", cover: <img src="https://example.com/fictional-cover.png" alt="" /> },
          { id: "p2", name: "Sam Sample", coverSeed: "p2" },
          { id: "p3", name: "Taylor Fictional", cover: null },
        ]}
      />,
    );
    const [own, stock, none] = screen.getAllByRole("button");
    // The cover's own frame, as a band, with the row's padding under it.
    const frame = own!.querySelector("[data-slot='candidate-cover-image']")!;
    expect(frame).toHaveClass("aspect-[6/1]");
    expect(frame.querySelector("img")).toHaveAttribute("src", "https://example.com/fictional-cover.png");
    expect(own!.querySelector("[data-slot='candidate-cover-stock']")).toBeNull();
    expect(own!.querySelector("[data-slot='candidate-cover-header']")!.lastElementChild).toHaveClass("px-3", "py-2");
    // Nobody's own: the kit's stock banner in the same frame, left off paper.
    const standIn = stock!.querySelector("[data-slot='candidate-cover-stock']")!;
    expect(standIn).toHaveClass("print:hidden");
    expect(standIn.querySelector("[data-slot='candidate-cover-image']")).toHaveClass("aspect-[6/1]");
    expect(none!.querySelector("[data-slot='candidate-cover-image']")).toBeNull();
    // Each row clips its cover to its corners, and is still one tab stop that Enter picks.
    expect(own).toHaveClass("overflow-hidden");
    expect(own).toHaveAttribute("tabindex", "0");
    expect(own).toHaveAttribute("aria-current", "true");
  });

  it("picks a row from the keyboard", async () => {
    const onSelect = vi.fn();
    render(<CandidateShortlistQueue items={ITEMS} onSelect={onSelect} />);
    screen.getAllByRole("button")[1]!.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onSelect).toHaveBeenCalledTimes(2);
    expect(onSelect).toHaveBeenLastCalledWith("p2");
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
