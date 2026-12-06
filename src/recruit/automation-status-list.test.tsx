import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AutomationStatusList, type AutomationStatusItem } from "./automation-status-list";

// Fictional jobs and log lines only.

const JOBS: AutomationStatusItem[] = [
  {
    id: "replies",
    name: "Reply watcher",
    description: "Moves a lead when its contact replies.",
    schedule: "Every 15 minutes",
    installed: true,
    lastRunAt: "Today 09:45",
    lastLog: "Checked 42 threads, moved 2 leads to Replied (positive).",
    action: <button type="button">Run now</button>,
  },
  {
    id: "opens",
    name: "Link open alerts",
    description: "Flags a lead whose contact opened your link.",
    installed: true,
    lastRunAt: "Today 09:30",
    lastRunStatus: "failed",
    lastLog: "Error: the fictional link service timed out after 30s",
  },
  { id: "digest", name: "Morning digest", installed: false },
  { id: "import", name: "Job post import", installed: true, lastRunStatus: "running" },
];

const row = (name: string) => screen.getByText(name).closest<HTMLElement>("[data-slot='automation-status']")!;

describe("automation status list", () => {
  it("lists each job with what it does, whether it is installed, its last run and its last log line", () => {
    const { container } = render(<AutomationStatusList items={JOBS} />);

    const section = container.firstElementChild!;
    expect(section).toHaveAttribute("data-slot", "automation-status-list");
    expect(screen.getByRole("region", { name: /Automations/ })).toBe(section);
    expect(screen.getByRole("heading", { name: /Automations/ })).toHaveTextContent("4");

    const replies = row("Reply watcher");
    expect(replies).toHaveAttribute("data-installed", "true");
    expect(replies).toHaveAttribute("data-run-status", "succeeded");
    expect(within(replies).getByText("Installed")).toHaveAttribute("data-slot", "status-badge");
    expect(replies).toHaveTextContent("Moves a lead when its contact replies. · Every 15 minutes");
    expect(replies.querySelector("[data-slot='automation-last-run']")).toHaveTextContent("Last ran Today 09:45 · Succeeded");
    const log = replies.querySelector("[data-slot='automation-last-log']")!;
    expect(log).toHaveTextContent("Last log line: Checked 42 threads, moved 2 leads to Replied (positive).");
    expect(log).toHaveAttribute("title", "Checked 42 threads, moved 2 leads to Replied (positive).");
    expect(log).toHaveClass("truncate", "font-mono");
    expect(within(replies).getByRole("button", { name: "Run now" })).toBeInTheDocument();

    const opens = row("Link open alerts");
    expect(opens).toHaveAttribute("data-run-status", "failed");
    expect(opens.querySelector("[data-slot='automation-last-run']")).toHaveTextContent("Last ran Today 09:30 · Failed");

    const digest = row("Morning digest");
    expect(digest).toHaveAttribute("data-installed", "false");
    expect(within(digest).getByText("Not installed")).toBeInTheDocument();
    expect(digest).toHaveAttribute("data-run-status", "never");
    expect(digest.querySelector("[data-slot='automation-last-run']")).toHaveTextContent("Never run");
    expect(digest.querySelector("[data-slot='automation-last-log']")).toBeNull();

    expect(row("Job post import").querySelector("[data-slot='automation-last-run']")).toHaveTextContent("Running");
  });

  it("takes the host's words", () => {
    render(
      <AutomationStatusList
        items={JOBS.slice(1, 3)}
        title="Background jobs"
        labels={{ notInstalled: "Off", lastRun: "Ran", status: { failed: "Errored" } }}
      />,
    );

    expect(screen.getByRole("heading", { name: /Background jobs/ })).toBeInTheDocument();
    expect(row("Link open alerts").querySelector("[data-slot='automation-last-run']")).toHaveTextContent("Ran Today 09:30 · Errored");
    expect(within(row("Morning digest")).getByText("Off")).toBeInTheDocument();
  });

  it("shows a skeleton while loading, the host's error when it failed, and the empty state when there are none", () => {
    const { container, rerender } = render(<AutomationStatusList items={[]} loading />);
    expect(container.querySelector("[data-slot='automation-status']")).toBeNull();
    expect(screen.queryByText("No automations yet")).toBeNull();

    rerender(<AutomationStatusList items={[]} error="Couldn't load the automations." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load the automations.");

    rerender(<AutomationStatusList items={[]} />);
    expect(screen.getByText("No automations yet")).toBeInTheDocument();
    expect(screen.queryByText(/Get started/)).toBeNull();
  });
});
