import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RecordNoticeList, type RecordNoticeItem } from "./record-notice-list";

// Fictional notices only.

const NOTICES: RecordNoticeItem[] = [
  {
    id: 1,
    tone: "error",
    title: "No work email found for Alex Sample",
    detail: "Tried three address patterns.",
    source: "Email finder",
    timestamp: "10:02",
    action: <button type="button">Retry</button>,
  },
  { id: 2, title: "The job post has been taken down", timestamp: "Yesterday" },
  { id: 3, tone: "info", title: "Example Co opened a second office", source: "Company watch" },
];

describe("record notice list", () => {
  it("lists each notice quietly under a counted heading, its tone in a word as well as a glyph", () => {
    const { container } = render(<RecordNoticeList notices={NOTICES} />);

    const section = container.firstElementChild!;
    expect(section).toHaveAttribute("data-slot", "record-notice-list");
    expect(screen.getByRole("region", { name: /Notices/ })).toBe(section);
    expect(screen.getByRole("heading", { name: /Notices/ })).toHaveTextContent("3");

    const rows = screen.getAllByRole("listitem");
    expect(rows.map((row) => row.getAttribute("data-tone"))).toEqual(["error", "warning", "info"]);
    expect(rows[0]).toHaveTextContent("Problem: No work email found for Alex Sample");
    expect(rows[0]).toHaveTextContent("Tried three address patterns.");
    expect(rows[0]).toHaveTextContent("Email finder · 10:02");
    expect(within(rows[0]!).getByRole("button", { name: "Retry" })).toBeInTheDocument();
    // A notice without a tone is a warning.
    expect(rows[1]).toHaveTextContent("Warning: The job post has been taken down");
    expect(rows[2]).toHaveTextContent("Note: Example Co opened a second office");
    expect(rows[2]).toHaveTextContent("Company watch");

    // Quiet: nothing interrupts the reader.
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("takes the host's heading and words for each tone", () => {
    render(
      <RecordNoticeList notices={NOTICES.slice(0, 1)} title="From automations" labels={{ tone: { error: "Failed" } }} />,
    );

    expect(screen.getByRole("heading", { name: /From automations/ })).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveTextContent("Failed: No work email found for Alex Sample");
  });

  it("renders nothing at all with no notices", () => {
    const { container } = render(<RecordNoticeList notices={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
