import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CandidateGradeBadge } from "./candidate-grade";
import { CandidatePipelineBoard } from "./candidate-pipeline-board";
import { CandidatePipelineCard } from "./candidate-pipeline-card";
import { CandidateRankBadge } from "./candidate-rank-badge";
import { RecordNextStep } from "./record-next-step";

// Fictional people, ranks and stages only.

describe("candidate rank badge", () => {
  it("shows where a person stands with grouped figures, and says it in words to a screen reader", () => {
    const { container } = render(<CandidateRankBadge rank={561} total={3455} locale="en-GB" />);

    const badge = container.firstElementChild!;
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge).toHaveAttribute("data-rank", "561");
    expect(badge).toHaveClass("tabular-nums");
    expect(within(badge as HTMLElement).getByText("#561 of 3,455")).toHaveAttribute("aria-hidden", "true");
    expect(badge.querySelector(".sr-only")).toHaveTextContent("Rank 561 of 3,455");
  });

  it("groups for the host's locale, shows a rank without a total, and takes the host's words", () => {
    const { container, rerender } = render(<CandidateRankBadge rank={1200} total={34550} locale="de-DE" />);
    expect(container.firstElementChild).toHaveTextContent("#1.200 of 34.550");

    rerender(<CandidateRankBadge rank={7} locale="en-GB" />);
    expect(container.firstElementChild).toHaveTextContent("#7Rank 7");

    rerender(
      <CandidateRankBadge
        rank={7}
        total={40}
        locale="en-GB"
        labels={{ text: (rank, total) => `${rank}/${total}`, name: (rank, total) => `Ranked ${rank} out of ${total}` }}
      />,
    );
    expect(screen.getByText("7/40")).toBeInTheDocument();
    expect(screen.getByText("Ranked 7 out of 40")).toHaveClass("sr-only");
  });
});

interface Person {
  id: string;
  name: string;
  stage: string;
  rank: number;
}

describe("a board of people to reach", () => {
  it("draws each person's rank, grade, current role and next step on the pipeline card", () => {
    render(
      <CandidatePipelineBoard<Person>
        columns={[
          { id: "to-reach", title: "To reach" },
          { id: "connection-sent", title: "Connection sent" },
          { id: "contacted", title: "Contacted" },
          { id: "replied-positive", title: "Replied (positive)", tone: "success" },
          { id: "replied-negative", title: "Replied (negative)" },
        ]}
        items={[{ id: "p1", name: "Alex Sample", stage: "replied-positive", rank: 561 }]}
        getId={(person) => person.id}
        getStage={(person) => person.stage}
        getName={(person) => person.name}
        renderCard={(person) => (
          <CandidatePipelineCard
            name={person.name}
            headline="Staff Engineer"
            company={<span>Example Co</span>}
            cover={null}
            badges={
              <>
                <CandidateRankBadge rank={person.rank} total={3455} locale="en-GB" />
                <CandidateGradeBadge grade="A" size="compact" />
                <span>Wants a call</span>
              </>
            }
            footer={<RecordNextStep as="span" step="Book the call" due="Fri 14:00" urgency="due" />}
            onSelect={() => undefined}
          />
        )}
      />,
    );

    const card = screen.getByRole("button", { name: /Alex Sample/ });
    expect(card).toHaveAttribute("data-slot", "candidate-pipeline-card");
    expect(within(card).getByText("#561 of 3,455")).toBeInTheDocument();
    expect(within(card).getByText("Staff Engineer")).toBeInTheDocument();
    expect(within(card).getByText("Wants a call")).toBeInTheDocument();
    const footer = card.querySelector("[data-slot='candidate-pipeline-card-footer']");
    expect(footer).toHaveTextContent("Book the call · Fri 14:00");
  });

  it("draws no footer on a card without one", () => {
    const { container } = render(<CandidatePipelineCard name="Alex Sample" onSelect={() => undefined} />);
    expect(container.querySelector("[data-slot='candidate-pipeline-card-footer']")).toBeNull();
  });
});
