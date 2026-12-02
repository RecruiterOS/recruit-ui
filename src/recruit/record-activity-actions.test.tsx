import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Eye, Mail, MessageSquare, NotebookPen, Phone } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { CandidateActivityTimeline } from "./candidate-activity-timeline";
import { RecordActivityUndo, RecordQuickActions, type RecordQuickAction } from "./record-activity-actions";

// Fictional people and activity only.

const TOUCH = "pointer-coarse:min-h-[max(44px,2.75rem)]";

function deferred() {
  let resolve: () => void = () => undefined;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("record activity undo", () => {
  it("sits under a logged row's title in the activity timeline, named for what it undoes", async () => {
    const user = userEvent.setup();
    const pending = deferred();
    const onUndo = vi.fn(() => pending.promise);
    render(
      <CandidateActivityTimeline
        groups={[
          {
            id: "today",
            label: "Today",
            items: [
              {
                id: "call",
                icon: Phone,
                title: "You logged a call",
                subtitle: "Call · Alex Sample",
                timestamp: "10:02",
                actions: <RecordActivityUndo subject="You logged a call" onUndo={onUndo} />,
              },
              { id: "open", icon: Eye, iconTone: "info", title: "Alex Sample opened your link", timestamp: "09:40" },
            ],
          },
        ]}
      />,
    );

    const actions = document.querySelector<HTMLElement>("[data-slot='candidate-activity-actions']")!;
    const undo = within(actions).getByRole("button", { name: "Undo: You logged a call" });
    expect(undo).toHaveTextContent("Undo");
    expect(undo.className).toContain(TOUCH);
    // Only the logged row has one.
    expect(document.querySelectorAll("[data-slot='candidate-activity-actions']")).toHaveLength(1);

    await user.click(undo);
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(undo).toBeDisabled();
    pending.resolve();
    await waitFor(() => expect(undo).toBeEnabled());
  });

  it("says an undo failed beside it, and keeps its click from a clickable card", async () => {
    const user = userEvent.setup();
    const onCardClick = vi.fn();
    render(
      <div onClick={onCardClick}>
        <RecordActivityUndo
          subject="You logged an email"
          onUndo={() => Promise.reject(new Error("Fictional outage"))}
          labels={{ undo: "Take back", undoName: (subject) => `Take back ${subject}` }}
        />
      </div>,
    );

    await user.click(screen.getByRole("button", { name: "Take back You logged an email" }));
    expect(onCardClick).not.toHaveBeenCalled();
    expect(await screen.findByRole("alert")).toHaveTextContent("That didn't undo. Try again.");
  });
});

describe("record quick actions", () => {
  const actions = (overrides: Partial<Record<string, () => unknown>> = {}): RecordQuickAction[] => [
    { id: "call", label: "Log a call", icon: Phone, onSelect: overrides.call ?? (() => undefined) },
    { id: "email", label: "Log an email", icon: Mail, onSelect: overrides.email ?? (() => undefined) },
    { id: "message", label: "Log a message", icon: MessageSquare, onSelect: overrides.message ?? (() => undefined) },
    { id: "note", label: "Add a note", icon: NotebookPen, onSelect: overrides.note ?? (() => undefined) },
  ];

  it("offers each action as a labelled button in a named group", async () => {
    const user = userEvent.setup();
    const call = vi.fn();
    render(<RecordQuickActions actions={actions({ call })} />);

    const group = screen.getByRole("group", { name: "Quick actions" });
    expect(group).toHaveAttribute("data-slot", "record-quick-actions");
    const buttons = within(group).getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(["Log a call", "Log an email", "Log a message", "Add a note"]);
    expect(buttons.map((button) => button.getAttribute("data-action"))).toEqual(["call", "email", "message", "note"]);
    for (const button of buttons) expect(button.className).toContain(TOUCH);

    await user.click(screen.getByRole("button", { name: "Log a call" }));
    expect(call).toHaveBeenCalledTimes(1);
  });

  it("holds an action while the promise it returns settles", async () => {
    const user = userEvent.setup();
    const pending = deferred();
    render(<RecordQuickActions actions={actions({ email: () => pending.promise })} label="Log activity" />);

    const email = within(screen.getByRole("group", { name: "Log activity" })).getByRole("button", { name: "Log an email" });
    await user.click(email);
    expect(email).toBeDisabled();
    expect(email).toHaveAttribute("aria-busy", "true");
    // The others stay free.
    expect(screen.getByRole("button", { name: "Log a call" })).toBeEnabled();

    pending.resolve();
    await waitFor(() => expect(email).toBeEnabled());
  });

  it("renders nothing with no actions", () => {
    const { container } = render(<RecordQuickActions actions={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
