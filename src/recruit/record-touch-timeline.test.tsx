import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CalendarDays, Mail, MessageSquare, Phone } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { RecordActivityUndo } from "./record-activity-actions";
import {
  RecordTouchTimeline,
  recordTouchChannelLabels,
  recordTouchChannels,
  recordTouchIcon,
  recordTouchTitle,
  type RecordTouchItem,
} from "./record-touch-timeline";

// Fictional people, companies and messages only.

/** Midday on Saturday 12 December 2026, in UTC. */
const NOW = new Date("2026-12-12T12:00:00Z");

const TOUCHES: RecordTouchItem[] = [
  // Given out of order: the timeline sorts them.
  {
    id: "email",
    channel: "email",
    direction: "in",
    with: "Alex Sample",
    occurredAt: "2026-12-07T09:05:00Z",
    body: "Thanks for the note.\nTuesday works for me.",
    detail: "Example Co · Head of Sales · logged by Jordan Example",
  },
  { id: "call", channel: "call", direction: "out", with: "Alex Sample", occurredAt: "2026-12-12T08:30:00Z" },
  { id: "meeting", channel: "meeting", direction: "in", with: "Mei Example", occurredAt: new Date("2026-12-12T10:15:00Z") },
  { id: "linkedin", channel: "linkedin", direction: "out", with: "Mei Example", occurredAt: "2026-12-07T16:40:00Z" },
];

const periods = () => [...document.querySelectorAll<HTMLElement>("[data-slot='candidate-activity-period']")];
const rows = (scope: ParentNode = document) => [...scope.querySelectorAll<HTMLElement>("[data-channel]")];
const titles = (scope: ParentNode = document) =>
  rows(scope).map((row) => row.querySelector("p")!.textContent);

describe("record touch helpers", () => {
  it("word a touch by its channel, its direction and who it was with", () => {
    expect(recordTouchTitle({ channel: "call", direction: "out", with: "Alex Sample" })).toBe("Call to Alex Sample");
    expect(recordTouchTitle({ channel: "email", direction: "in", with: "Alex Sample" })).toBe("Email from Alex Sample");
    expect(recordTouchTitle({ channel: "linkedin", direction: "in", with: "Alex Sample" })).toBe("LinkedIn message from Alex Sample");
    expect(recordTouchTitle({ channel: "text", direction: "out", with: "Alex Sample" })).toBe("Text message to Alex Sample");
    expect(recordTouchTitle({ channel: "whatsapp", direction: "in", with: "Alex Sample" })).toBe("WhatsApp message from Alex Sample");
    // A meeting says "with" whichever way it was recorded.
    expect(recordTouchTitle({ channel: "meeting", direction: "out", with: "Alex Sample" })).toBe("Meeting with Alex Sample");
    expect(recordTouchTitle({ channel: "meeting", direction: "in", with: "Alex Sample" })).toBe("Meeting with Alex Sample");
  });

  it("say \"them\" with nobody named, as on a person's own timeline", () => {
    expect(recordTouchTitle({ channel: "call", direction: "out" })).toBe("Call to them");
    expect(recordTouchTitle({ channel: "email", direction: "in" })).toBe("Email from them");
    expect(recordTouchTitle({ channel: "meeting", direction: "out" })).toBe("Meeting with them");
    // A name of spaces is nobody.
    expect(recordTouchTitle({ channel: "call", direction: "out", with: "  " })).toBe("Call to them");
  });

  it("read an unknown channel as a plain message, and never as an inherited property", () => {
    expect(recordTouchTitle({ channel: "fax", direction: "out", with: "Alex Sample" })).toBe("Message to Alex Sample");
    expect(recordTouchTitle({ channel: "", direction: "in" })).toBe("Message from them");
    expect(recordTouchTitle({ channel: "toString", direction: "out" })).toBe("Message to them");
    expect(recordTouchIcon("fax")).toBe(MessageSquare);
    expect(recordTouchIcon("constructor")).toBe(MessageSquare);
  });

  it("take the host's words", () => {
    const labels = {
      channels: { call: "Phone call" },
      message: "Note",
      to: "for",
      from: "by",
      with: "alongside",
      them: "this person",
    };
    expect(recordTouchTitle({ channel: "call", direction: "out" }, labels)).toBe("Phone call for this person");
    expect(recordTouchTitle({ channel: "email", direction: "in", with: "Alex Sample" }, labels)).toBe("Email by Alex Sample");
    expect(recordTouchTitle({ channel: "meeting", direction: "in" }, labels)).toBe("Meeting alongside this person");
    expect(recordTouchTitle({ channel: "fax", direction: "out" }, labels)).toBe("Note for this person");
  });

  it("give each channel its glyph and its default word", () => {
    expect(recordTouchIcon("call")).toBe(Phone);
    expect(recordTouchIcon("email")).toBe(Mail);
    expect(recordTouchIcon("meeting")).toBe(CalendarDays);
    for (const channel of ["linkedin", "text", "whatsapp"] as const) expect(recordTouchIcon(channel)).toBe(MessageSquare);
    expect(recordTouchChannels).toEqual(["call", "email", "linkedin", "meeting", "text", "whatsapp"]);
    expect(recordTouchChannels.map((channel) => recordTouchChannelLabels[channel])).toEqual([
      "Call",
      "Email",
      "LinkedIn message",
      "Meeting",
      "Text message",
      "WhatsApp message",
    ]);
  });
});

describe("record touch timeline", () => {
  it("sorts the touches newest first and groups them by day, each day counted", () => {
    const { container } = render(<RecordTouchTimeline touches={TOUCHES} now={NOW} timeZone="UTC" />);

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-slot", "record-touch-timeline");
    expect(root).toHaveAttribute("data-group-by", "day");
    // The timeline inside keeps its own slot.
    expect(root.firstElementChild).toHaveAttribute("data-slot", "candidate-activity-timeline");
    expect(root).not.toHaveAttribute("role");

    const [today, monday, ...rest] = periods();
    expect(rest).toHaveLength(0);
    expect(within(today!).getByRole("heading")).toHaveTextContent(/^Today2$/);
    expect(within(monday!).getByRole("heading")).toHaveTextContent(/^Monday 7 December2$/);
    expect(titles(today!)).toEqual(["Meeting with Mei Example", "Call to Alex Sample"]);
    expect(titles(monday!)).toEqual(["LinkedIn message to Mei Example", "Email from Alex Sample"]);
  });

  it("marks each row with its channel and direction, and one they sent in another colour", () => {
    render(<RecordTouchTimeline touches={TOUCHES} now={NOW} timeZone="UTC" />);

    expect(rows().map((row) => [row.dataset.channel, row.dataset.direction])).toEqual([
      ["meeting", "in"],
      ["call", "out"],
      ["linkedin", "out"],
      ["email", "in"],
    ]);
    const glyph = (channel: string) => document.querySelector(`[data-channel='${channel}'] svg`)!;
    expect(glyph("call")).toHaveClass("lucide-phone", "text-muted-foreground");
    expect(glyph("linkedin")).toHaveClass("lucide-message-square", "text-muted-foreground");
    expect(glyph("email")).toHaveClass("lucide-mail");
    expect(glyph("email")).not.toHaveClass("text-muted-foreground");
    // A meeting has no direction that matters: it is never marked as theirs.
    expect(glyph("meeting")).toHaveClass("lucide-calendar-days", "text-muted-foreground");
  });

  it("shows the time on the reader's clock, the detail line, and what was said behind a toggle", async () => {
    const user = userEvent.setup();
    render(<RecordTouchTimeline touches={TOUCHES} now={NOW} timeZone="UTC" timelineLabels={{ hideBody: "Hide message" }} />);

    const email = document.querySelector<HTMLElement>("[data-channel='email']")!;
    const time = email.querySelector("time")!;
    expect(time).toHaveTextContent("09:05");
    expect(time).toHaveAttribute("datetime", "2026-12-07T09:05:00.000Z");
    expect(within(email).getByText("Example Co · Head of Sales · logged by Jordan Example")).toBeInTheDocument();

    expect(screen.queryByText(/Tuesday works for me/)).toBeNull();
    await user.click(within(email).getByRole("button", { name: "Show full text" }));
    expect(screen.getByText(/Tuesday works for me/)).toHaveClass("whitespace-pre-wrap");
    expect(within(email).getByRole("button", { name: "Hide message" })).toHaveAttribute("aria-expanded", "true");
    // A touch with nothing said has no toggle.
    expect(within(document.querySelector<HTMLElement>("[data-channel='call']")!).queryByRole("button")).toBeNull();
  });

  it("reads days and times in the given time zone", () => {
    const late: RecordTouchItem[] = [
      { id: "late", channel: "call", direction: "out", with: "Alex Sample", occurredAt: "2026-12-11T23:30:00Z" },
    ];
    // Half past eleven at night in London is the day before today.
    const { rerender } = render(<RecordTouchTimeline touches={late} now={NOW} timeZone="Europe/London" />);
    expect(within(periods()[0]!).getByRole("heading")).toHaveTextContent(/^Friday 11 December1$/);
    expect(document.querySelector("time")).toHaveTextContent("23:30");

    // In Tokyo it is already half past eight this morning.
    rerender(<RecordTouchTimeline touches={late} now={NOW} timeZone="Asia/Tokyo" />);
    expect(within(periods()[0]!).getByRole("heading")).toHaveTextContent(/^Today1$/);
    expect(document.querySelector("time")).toHaveTextContent("08:30");
    expect(document.querySelector("time")).toHaveAttribute("datetime", "2026-12-11T23:30:00.000Z");
  });

  it("says which year a day in another year was", () => {
    render(
      <RecordTouchTimeline
        touches={[{ id: "old", channel: "email", direction: "out", with: "Alex Sample", occurredAt: "2025-03-04T11:00:00Z" }]}
        now={NOW}
        timeZone="UTC"
      />,
    );
    expect(within(periods()[0]!).getByRole("heading")).toHaveTextContent(/^Tuesday,? 4 March 20251$/);
  });

  it("groups one person's own timeline by month, with \"them\" in each title and the day beside the time", () => {
    const own: RecordTouchItem[] = [
      { id: "a", channel: "call", direction: "out", occurredAt: "2026-11-30T17:45:00Z" },
      { id: "b", channel: "email", direction: "in", occurredAt: "2026-12-07T09:05:00Z" },
      { id: "c", channel: "meeting", direction: "out", occurredAt: "2026-12-12T10:15:00Z" },
    ];
    const { container } = render(<RecordTouchTimeline touches={own} groupBy="month" now={NOW} timeZone="UTC" />);

    expect(container.firstElementChild).toHaveAttribute("data-group-by", "month");
    const [december, november] = periods();
    // A month is never "Today".
    expect(within(december!).getByRole("heading")).toHaveTextContent(/^December 20262$/);
    expect(within(november!).getByRole("heading")).toHaveTextContent(/^November 20261$/);
    expect(titles(december!)).toEqual(["Meeting with them", "Email from them"]);
    expect(titles(november!)).toEqual(["Call to them"]);
    expect(november!.querySelector("time")).toHaveTextContent(/^30 Nov,? 17:45$/);
  });

  it("puts the host's control under a row's title", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    render(
      <RecordTouchTimeline
        now={NOW}
        timeZone="UTC"
        touches={[
          {
            id: "logged",
            channel: "call",
            direction: "out",
            with: "Alex Sample",
            occurredAt: "2026-12-12T08:30:00Z",
            actions: <RecordActivityUndo subject="Call to Alex Sample" onUndo={onUndo} />,
          },
        ]}
      />,
    );

    const actions = document.querySelector<HTMLElement>("[data-slot='candidate-activity-actions']")!;
    await user.click(within(actions).getByRole("button", { name: "Undo: Call to Alex Sample" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it("takes the host's words for the channels, the title and today", () => {
    render(
      <RecordTouchTimeline
        touches={TOUCHES}
        now={NOW}
        timeZone="UTC"
        labels={{ today: "This morning", channels: { call: "Phone call" }, to: "for", with: "alongside" }}
      />,
    );

    expect(within(periods()[0]!).getByRole("heading")).toHaveTextContent(/^This morning2$/);
    expect(titles()).toEqual([
      "Meeting alongside Mei Example",
      "Phone call for Alex Sample",
      "LinkedIn message for Mei Example",
      "Email from Alex Sample",
    ]);
  });

  it("words the dates for the locale", () => {
    render(<RecordTouchTimeline touches={TOUCHES} now={NOW} timeZone="UTC" locale="en-US" />);
    expect(within(periods()[1]!).getByRole("heading")).toHaveTextContent(/^Monday, December 72$/);
  });

  it("shows an unknown channel as a plain message, and a touch with no date last", () => {
    render(
      <RecordTouchTimeline
        now={NOW}
        timeZone="UTC"
        labels={{ noDate: "Undated" }}
        touches={[
          { id: "undated", channel: "email", direction: "out", with: "Alex Sample", occurredAt: "not a date" },
          { id: "fax", channel: "fax", direction: "in", with: "Alex Sample", occurredAt: "2026-12-12T07:00:00Z" },
          { id: "undated-2", channel: "call", direction: "out", with: "Mei Example", occurredAt: "" },
        ]}
      />,
    );

    const [today, undated] = periods();
    expect(titles(today!)).toEqual(["Message from Alex Sample"]);
    expect(rows(today!)[0]).toHaveAttribute("data-channel", "fax");
    expect(rows(today!)[0]!.querySelector("svg")).toHaveClass("lucide-message-square");
    // Kept, in the order given, with no time to show.
    expect(within(undated!).getByRole("heading")).toHaveTextContent(/^Undated2$/);
    expect(titles(undated!)).toEqual(["Email to Alex Sample", "Call to Mei Example"]);
    expect(undated!.querySelector("time")).toBeNull();
  });

  it("shows a skeleton while loading and the kit's empty state with nothing recorded", () => {
    const { rerender } = render(<RecordTouchTimeline touches={[]} loading />);
    const timeline = () => document.querySelector("[data-slot='candidate-activity-timeline']")!;
    expect(timeline()).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("No messages, calls or meetings yet")).toBeNull();

    rerender(<RecordTouchTimeline touches={[]} />);
    expect(timeline()).not.toHaveAttribute("aria-busy");
    expect(screen.getByText("No messages, calls or meetings yet")).toBeInTheDocument();

    rerender(<RecordTouchTimeline touches={[]} empty={{ title: "Nothing logged with Alex yet", description: "Log a call to start." }} />);
    expect(screen.getByText("Nothing logged with Alex yet")).toBeInTheDocument();
    expect(screen.getByText("Log a call to start.")).toBeInTheDocument();

    // Touches already in hand show while more load.
    rerender(<RecordTouchTimeline touches={TOUCHES} loading now={NOW} timeZone="UTC" />);
    expect(rows()).toHaveLength(4);
  });

  it("is a named region when labelled, keeps a host role, and passes its own props to the root", () => {
    const { unmount } = render(
      <RecordTouchTimeline touches={TOUCHES} now={NOW} timeZone="UTC" aria-label="Fictional activity" id="activity" className="mt-4" />,
    );
    const region = screen.getByRole("region", { name: "Fictional activity" });
    expect(region).toHaveAttribute("data-slot", "record-touch-timeline");
    expect(region).toHaveAttribute("id", "activity");
    expect(region).toHaveClass("mt-4");
    // One region, not two: the timeline inside takes no label.
    expect(screen.getAllByRole("region")).toHaveLength(1);
    unmount();

    render(<RecordTouchTimeline touches={TOUCHES} now={NOW} timeZone="UTC" role="group" aria-label="Fictional group" />);
    expect(screen.getByRole("group", { name: "Fictional group" })).toHaveAttribute("data-slot", "record-touch-timeline");
  });

  it("leaves the touches it was given in the order it was given them", () => {
    const given = [...TOUCHES];
    render(<RecordTouchTimeline touches={given} now={NOW} timeZone="UTC" />);
    expect(given.map((touch) => touch.id)).toEqual(TOUCHES.map((touch) => touch.id));
  });
});
