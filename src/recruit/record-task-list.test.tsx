import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { RecordTaskList, type RecordTaskItem } from "./record-task-list";

// Fictional tasks and people only.

const CALL: RecordTaskItem = {
  id: "t1",
  title: "Call Alex Sample",
  body: "Ask about the platform team's plans.",
  due: "Thu 10:00",
  dueDateTime: "2026-12-03T10:00:00Z",
  assignee: "Jordan Example",
  status: "open",
  scope: "Contact",
};

const EMAIL: RecordTaskItem = {
  id: "t2",
  title: "Send the follow-up email",
  due: "Yesterday",
  overdue: true,
  status: "open",
  snoozedUntil: "Mon 09:00",
  scope: "Lead",
};

const DONE: RecordTaskItem = { id: "t3", title: "Research Example Co", status: "done", due: "Last week", overdue: true };

const TOUCH = "pointer-coarse:min-h-[max(44px,2.75rem)]";

function deferred() {
  let resolve: () => void = () => undefined;
  let reject: (cause: Error) => void = () => undefined;
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

const row = (title: string) => screen.getByText(title).closest<HTMLElement>("[data-slot='record-task']")!;

describe("record task list", () => {
  it("lists each task with its body, due time, assignee, snooze and what it is on, under a counted heading", () => {
    const { container } = render(<RecordTaskList tasks={[CALL, EMAIL, DONE]} />);

    const section = container.firstElementChild!;
    expect(section).toHaveAttribute("data-slot", "record-task-list");
    expect(screen.getByRole("region", { name: /Tasks/ })).toBe(section);
    expect(screen.getByRole("heading", { name: /Tasks/ })).toHaveTextContent("3");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);

    const call = row("Call Alex Sample");
    expect(call).toHaveAttribute("data-status", "open");
    expect(within(call).getByText("Ask about the platform team's plans.")).toBeInTheDocument();
    const due = within(call).getByText("Thu 10:00");
    expect(due.tagName).toBe("TIME");
    expect(due).toHaveAttribute("datetime", "2026-12-03T10:00:00Z");
    expect(call).toHaveTextContent("Due Thu 10:00");
    expect(call).toHaveTextContent("For Jordan Example");
    expect(within(call).getByText("Contact").closest("[data-slot='badge']")).not.toBeNull();

    // An overdue time says so in words as well as in colour.
    const email = row("Send the follow-up email");
    expect(email).toHaveAttribute("data-overdue", "true");
    expect(email).toHaveTextContent("Overdue: Due Yesterday");
    expect(email).toHaveTextContent("Snoozed until Mon 09:00");

    // A done task is struck through and no longer overdue.
    const done = row("Research Example Co");
    expect(done).toHaveAttribute("data-status", "done");
    expect(done).not.toHaveAttribute("data-overdue");
    expect(within(done).getByText("Research Example Co")).toHaveClass("line-through");
  });

  it("marks a task done from its checkbox, showing what it sent while it saves", async () => {
    const user = userEvent.setup();
    const pending = deferred();
    const onToggleDone = vi.fn((_task: RecordTaskItem, _done: boolean) => pending.promise);
    render(<RecordTaskList tasks={[CALL]} onToggleDone={onToggleDone} />);

    const box = screen.getByRole("checkbox", { name: "Done: Call Alex Sample" });
    expect(box).not.toBeChecked();
    // The box's tap area is its label: 44px on a touchscreen.
    expect(box.parentElement!.className).toContain(TOUCH);

    await user.click(box);
    expect(onToggleDone).toHaveBeenCalledWith(CALL, true);
    expect(box).toBeChecked();
    expect(box).toBeDisabled();
    expect(row("Call Alex Sample")).toHaveAttribute("aria-busy", "true");

    pending.resolve();
    // Saved: the host's record decides again.
    await waitFor(() => expect(box).not.toBeChecked());
    expect(box).toBeEnabled();
  });

  it("says a save failed under its task", async () => {
    const user = userEvent.setup();
    render(
      <RecordTaskList
        tasks={[CALL]}
        onToggleDone={() => Promise.reject(new Error("Fictional outage"))}
        labels={{ failed: (cause) => `Not saved: ${(cause as Error).message}` }}
      />,
    );

    await user.click(screen.getByRole("checkbox", { name: "Done: Call Alex Sample" }));
    expect(await within(row("Call Alex Sample")).findByRole("alert")).toHaveTextContent("Not saved: Fictional outage");
  });

  it("snoozes an open task from its menu, with the host's choices", async () => {
    const user = userEvent.setup();
    const onSnooze = vi.fn();
    render(
      <RecordTaskList
        tasks={[CALL, DONE]}
        onSnooze={onSnooze}
        snoozeOptions={[
          { id: "1h", label: "In an hour" },
          { id: "tomorrow", label: "Tomorrow morning" },
        ]}
      />,
    );

    // A done task has nothing to snooze.
    expect(screen.queryByRole("button", { name: "Snooze Research Example Co" })).toBeNull();

    const snooze = screen.getByRole("button", { name: "Snooze Call Alex Sample" });
    expect(snooze.className).toContain(TOUCH);
    snooze.focus();
    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(menu).toHaveAttribute("data-slot", "record-task-snooze-menu");
    await user.click(within(menu).getByRole("menuitem", { name: "Tomorrow morning" }));
    expect(onSnooze).toHaveBeenCalledWith(CALL, "tomorrow");
  });

  it("offers the default snooze choices", async () => {
    const user = userEvent.setup();
    render(<RecordTaskList tasks={[CALL]} onSnooze={() => undefined} />);

    await user.click(screen.getByRole("button", { name: "Snooze Call Alex Sample" }));
    expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual([
      "Later today",
      "Tomorrow",
      "Next week",
    ]);
  });

  it("opens a task from its title, and shows the host's action beside the heading", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(<RecordTaskList tasks={[CALL]} onOpen={onOpen} action={<button type="button">Add task</button>} />);

    await user.click(screen.getByRole("button", { name: "Open Call Alex Sample" }));
    expect(onOpen).toHaveBeenCalledWith(CALL);
    expect(screen.getByRole("button", { name: "Add task" })).toBeInTheDocument();
    // Without callbacks there is nothing else to press.
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("shows a skeleton while loading and the empty state when there are none", () => {
    const { container, rerender } = render(<RecordTaskList tasks={[]} loading />);
    expect(container.querySelector("[data-slot='record-task']")).toBeNull();
    expect(screen.queryByText("No tasks yet")).toBeNull();
    expect(screen.getByRole("heading", { name: "Tasks" })).toBeInTheDocument();

    rerender(<RecordTaskList tasks={[]} empty={{ title: "No tasks on this lead yet" }} />);
    expect(screen.getByText("No tasks on this lead yet")).toBeInTheDocument();
    expect(screen.queryByText(/Get started/)).toBeNull();
  });
});
