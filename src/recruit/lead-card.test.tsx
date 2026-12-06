import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Eye } from "lucide-react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { CandidatePipelineBoard } from "./candidate-pipeline-board";
import { LeadCard, leadBoardEmpty, leadBoardLabels } from "./lead-card";

// Fictional companies, people and stages only.

describe("lead card", () => {
  it("shows the company, its open role, the hiring contact, the next step, the last activity and its counts", () => {
    const { container } = render(
      <LeadCard
        company="Example Co"
        jobTitle="Senior Platform Engineer"
        contact="Alex Sample"
        contactTitle="Head of Talent"
        nextStep={{ step: "Call now: opened the link 2h ago", urgency: "now" }}
        lastActivity="Email sent"
        lastActivityAt="2h ago"
        counts={[{ id: "opens", value: 3, label: "link opens since first contact", icon: Eye }]}
        onSelect={() => undefined}
      />,
    );

    const card = screen.getByRole("button");
    expect(card).toHaveAttribute("data-slot", "lead-card");
    expect(card).toHaveAttribute("data-urgency", "now");
    expect(card).not.toHaveAttribute("data-restricted");
    expect(within(card).getByText("Example Co")).toBeInTheDocument();
    expect(within(card).getByText("Senior Platform Engineer")).toBeInTheDocument();
    expect(container.querySelector("[data-slot='lead-card-contact']")).toHaveTextContent("Alex Sample · Head of Talent");
    expect(card.querySelector("[data-slot='record-next-step']")).toHaveTextContent("Act now: Call now: opened the link 2h ago");
    expect(within(card).getByText(/Email sent/)).toHaveTextContent("Email sent · 2h ago");

    // A count says what it counts: in its tooltip, and to a screen reader after the number.
    const count = card.querySelector("[data-slot='lead-card-count']")!;
    expect(count).toHaveAttribute("title", "link opens since first contact");
    expect(count).toHaveTextContent("3 link opens since first contact");
  });

  it("is one button that opens the lead, holding only text, so nothing competes with it", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<LeadCard company="Example Co" contact="Alex Sample" onSelect={onSelect} />);

    const card = screen.getByRole("button");
    await user.click(screen.getByText("Alex Sample"));
    expect(onSelect).toHaveBeenCalledTimes(1);
    card.focus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(2);

    // A button holds phrasing content only, and no control of its own.
    expect(card.querySelector("div, p, button, a")).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("marks a lead nobody may contact with the host's words", () => {
    render(<LeadCard company="Example Co" restriction="Do not contact" onSelect={() => undefined} />);

    const card = screen.getByRole("button");
    expect(card).toHaveAttribute("data-restricted", "true");
    expect(within(card).getByText("Do not contact").closest("[data-slot='badge']")).toHaveAttribute("data-variant", "destructive");
  });

  it("leaves out what it isn't given", () => {
    const { container } = render(<LeadCard company="Example Co" onSelect={() => undefined} />);

    expect(screen.getByRole("button")).toHaveAttribute("data-urgency", "none");
    expect(container.querySelector("[data-slot='lead-card-contact']")).toBeNull();
    expect(container.querySelector("[data-slot='record-next-step']")).toBeNull();
    expect(container.querySelector("[data-slot='lead-card-count']")).toBeNull();
    expect(screen.getByRole("button")).toHaveTextContent(/^Example Co$/);
  });
});

interface Lead {
  id: string;
  company: string;
  stage: string;
}

const STAGES = [
  { id: "prospected", title: "Prospected" },
  { id: "contacted", title: "Contacted" },
  { id: "replied-positive", title: "Replied (positive)", tone: "success" as const },
  { id: "replied-negative", title: "Replied (negative)" },
  { id: "client", title: "Moved to client", tone: "success" as const },
];

function LeadBoard({ onMove }: { onMove: (lead: Lead, stage: string) => void }) {
  const [leads, setLeads] = useState<Lead[]>([
    { id: "l1", company: "Example Co", stage: "contacted" },
    { id: "l2", company: "Sample Labs", stage: "prospected" },
  ]);
  return (
    <CandidatePipelineBoard<Lead>
      columns={STAGES}
      items={leads}
      getId={(lead) => lead.id}
      getStage={(lead) => lead.stage}
      getName={(lead) => lead.company}
      labels={leadBoardLabels}
      empty={leadBoardEmpty}
      renderCard={(lead) => (
        <LeadCard
          company={lead.company}
          nextStep={{ step: "Waiting for a reply", urgency: "waiting" }}
          onSelect={() => undefined}
        />
      )}
      onMove={(lead, stage) => {
        onMove(lead, stage);
        setLeads((current) => current.map((each) => (each.id === lead.id ? { ...each, stage } : each)));
      }}
    />
  );
}

describe("a board of leads", () => {
  it("draws a lead card in each lead's stage and moves one from its menu, by keyboard, in the board's lead wording", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    render(<LeadBoard onMove={onMove} />);

    const column = (stage: string) =>
      document.querySelector(`[data-slot='candidate-pipeline-board-column'][data-stage='${stage}']`)!.parentElement!;
    expect(within(column("contacted")).getByText("Example Co").closest("[data-slot='lead-card']")).not.toBeNull();
    expect(within(column("client")).getByText("No leads in Moved to client")).toBeInTheDocument();

    const menu = screen.getByRole("button", { name: "Move Example Co to another stage" });
    menu.focus();
    await user.keyboard("{Enter}");
    await user.click(await screen.findByRole("menuitem", { name: "Move to Replied (positive)" }));

    expect(onMove).toHaveBeenCalledWith(expect.objectContaining({ id: "l1" }), "replied-positive");
    expect(within(column("replied-positive")).getByText("Example Co")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Moved Example Co to Replied (positive).");
  });

  it("says a board with no leads has none", () => {
    render(
      <CandidatePipelineBoard<Lead>
        columns={STAGES}
        items={[]}
        getId={(lead) => lead.id}
        getStage={(lead) => lead.stage}
        getName={(lead) => lead.company}
        labels={leadBoardLabels}
        empty={leadBoardEmpty}
      />,
    );
    expect(screen.getByText("No leads yet")).toBeInTheDocument();
  });
});
