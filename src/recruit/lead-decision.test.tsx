import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  LeadDecisionControl,
  LeadMoveToClient,
  leadDecisionOptions,
  type LeadDecision,
  type LeadMoveToClientProps,
} from "./lead-decision";

// Fictional companies and reasons only.

const STAGES = [
  { value: "prospected", label: "Prospected" },
  { value: "contacted", label: "Contacted" },
  { value: "replied", label: "Replied" },
];

/** A promise a test settles when it chooses. */
function deferred() {
  let resolve: () => void = () => undefined;
  let reject: (cause: Error) => void = () => undefined;
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

describe("lead decision control", () => {
  it("shows the stage as a labelled select and the decisions as buttons, the recorded one pressed, with its reason", () => {
    const { container } = render(
      <LeadDecisionControl
        subject="Example Co"
        value="later"
        reason="Hiring freeze until spring"
        onDecide={() => undefined}
        stage={{ value: "contacted", options: STAGES, onChange: () => undefined }}
      />,
    );

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-slot", "lead-decision-control");
    expect(root).toHaveAttribute("data-decision", "later");

    const stage = screen.getByRole("combobox", { name: "Stage" });
    expect(stage).toHaveTextContent("Contacted");

    const group = screen.getByRole("group", { name: "Decision" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(["Pursue", "Later", "Dismiss", "Lost"]);
    expect(within(group).getByRole("button", { name: "Later" })).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: "Pursue" })).toHaveAttribute("aria-pressed", "false");
    expect(container.querySelector("[data-slot='lead-decision-reason']")).toHaveTextContent("Why: Hiring freeze until spring");
  });

  it("saves a decision that asks no reason at once", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    render(<LeadDecisionControl subject="Example Co" onDecide={onDecide} />);

    await user.click(screen.getByRole("button", { name: "Pursue" }));
    expect(onDecide).toHaveBeenCalledWith("pursue", "");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("asks why before saving a decision that needs a reason, and holds Save until there is one", async () => {
    const user = userEvent.setup();
    const pending = deferred();
    const onDecide = vi.fn((_value: LeadDecision, _reason: string) => pending.promise);
    const options = leadDecisionOptions.map((option) =>
      option.value === "later" ? { ...option, suggestions: ["Hiring freeze"] } : option,
    );
    render(<LeadDecisionControl subject="Example Co" options={options} onDecide={onDecide} />);

    await user.click(screen.getByRole("button", { name: "Later" }));
    const dialog = await screen.findByRole("dialog", { name: "Later: Example Co" });
    const save = within(dialog).getByRole("button", { name: "Save Later" });
    expect(save).toBeDisabled();

    await user.click(within(dialog).getByText("Hiring freeze"));
    await user.type(within(dialog).getByRole("textbox"), " until spring");
    await user.click(save);
    expect(onDecide).toHaveBeenCalledWith("later", "Hiring freeze until spring");
    // Held while it saves, so two decisions never cross.
    expect(save).toBeDisabled();

    pending.resolve();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("button", { name: "Pursue" })).toBeEnabled();
  });

  it("asks with the destructive confirm for a decision that drops the lead", async () => {
    const user = userEvent.setup();
    render(<LeadDecisionControl subject="Example Co" onDecide={() => undefined} />);

    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    const dialog = await screen.findByRole("dialog", { name: "Dismiss: Example Co" });
    expect(within(dialog).getByRole("button", { name: "Save Dismiss" })).toHaveAttribute("data-variant", "destructive");
  });

  it("says a save failed under the buttons, in the host's words for what it rejected with", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn(async () => {
      throw new Error("Fictional outage");
    });
    render(
      <LeadDecisionControl
        subject="Example Co"
        onDecide={onDecide}
        labels={{ failed: (cause) => `Not saved: ${(cause as Error).message}` }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Lost" }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByRole("textbox"), "Chose another agency");
    await user.click(within(dialog).getByRole("button", { name: "Save Lost" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Not saved: Fictional outage");
    expect(screen.queryByRole("dialog")).toBeNull();
    // A failed save marks nothing recorded.
    expect(screen.getByRole("button", { name: "Lost" })).toHaveAttribute("aria-pressed", "false");
  });

  it("offers the host's own decisions and words, and its controls after them", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    render(
      <LeadDecisionControl<"keep" | "drop">
        subject="Example Co"
        options={[
          { value: "keep", label: "Keep" },
          { value: "drop", label: "Drop", reason: "optional" },
        ]}
        onDecide={onDecide}
        trailing={<button type="button">Move to client</button>}
        labels={{ decision: "What next", confirm: (option) => `Confirm ${option}` }}
      />,
    );

    const group = screen.getByRole("group", { name: "What next" });
    expect(within(group).getByRole("button", { name: "Move to client" })).toBeInTheDocument();

    await user.click(within(group).getByRole("button", { name: "Drop" }));
    const dialog = await screen.findByRole("dialog");
    // An optional reason can be left out.
    await user.click(within(dialog).getByRole("button", { name: "Confirm Drop" }));
    expect(onDecide).toHaveBeenCalledWith("drop", "");
  });

  it("holds every control while the host holds it", () => {
    render(
      <LeadDecisionControl
        subject="Example Co"
        disabled
        onDecide={() => undefined}
        stage={{ value: "contacted", options: STAGES, onChange: () => undefined }}
      />,
    );

    expect(screen.getByRole("combobox", { name: "Stage" })).toBeDisabled();
    for (const button of within(screen.getByRole("group", { name: "Decision" })).getAllByRole("button")) {
      expect(button).toBeDisabled();
    }
  });
});

/** A host that keeps whether the lead is moved, and saves each change when the test says. */
function MoveHost({
  move = () => Promise.resolve(),
  undo = () => Promise.resolve(),
  ...props
}: Partial<LeadMoveToClientProps> & { move?: () => Promise<void>; undo?: () => Promise<void> }) {
  const [moved, setMoved] = useState(false);
  return (
    <LeadMoveToClient
      subject="Example Co"
      moved={moved}
      onMove={async () => {
        await move();
        setMoved(true);
      }}
      onUndo={async () => {
        await undo();
        setMoved(false);
      }}
      {...props}
    />
  );
}

describe("lead move to client", () => {
  it("asks before it moves, and Cancel moves nothing", async () => {
    const user = userEvent.setup();
    const move = vi.fn(() => Promise.resolve());
    render(<MoveHost move={move} />);

    await user.click(screen.getByRole("button", { name: "Move to client" }));
    const confirm = await screen.findByRole("alertdialog", { name: "Move Example Co to clients?" });
    expect(confirm).toHaveTextContent("It leaves the leads board and opens as a client. You can undo this.");

    await user.click(within(confirm).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(move).not.toHaveBeenCalled();
    // Focus goes back to the button that opened it.
    await waitFor(() => expect(screen.getByRole("button", { name: "Move to client" })).toHaveFocus());
  });

  it("moves once confirmed, says so, and puts focus on Undo", async () => {
    const user = userEvent.setup();
    const pending = deferred();
    const { container } = render(<MoveHost move={() => pending.promise} />);

    await user.click(screen.getByRole("button", { name: "Move to client" }));
    const confirm = await screen.findByRole("alertdialog");
    const go = within(confirm).getByRole("button", { name: "Move to client" });
    await user.click(go);
    // Held while it saves.
    expect(go).toBeDisabled();
    expect(within(confirm).getByRole("button", { name: "Cancel" })).toBeDisabled();

    pending.resolve();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(container.firstElementChild).toHaveAttribute("data-moved", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Moved to client");
    const undo = screen.getByRole("button", { name: "Undo moving Example Co to clients" });
    await waitFor(() => expect(undo).toHaveFocus());
  });

  it("takes focus to Undo once a host that shows the move later does", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <LeadMoveToClient subject="Example Co" moved={false} onMove={() => Promise.resolve()} onUndo={() => undefined} />,
    );

    await user.click(screen.getByRole("button", { name: "Move to client" }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Move to client" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    // Not moved yet: focus waits on the button.
    await waitFor(() => expect(screen.getByRole("button", { name: "Move to client" })).toHaveFocus());

    rerender(<LeadMoveToClient subject="Example Co" moved onMove={() => Promise.resolve()} onUndo={() => undefined} />);
    expect(screen.getByRole("button", { name: "Undo moving Example Co to clients" })).toHaveFocus();
  });

  it("keeps the confirmation open with an error line when the move fails", async () => {
    const user = userEvent.setup();
    render(<MoveHost move={() => Promise.reject(new Error("Fictional outage"))} />);

    await user.click(screen.getByRole("button", { name: "Move to client" }));
    const confirm = await screen.findByRole("alertdialog");
    await user.click(within(confirm).getByRole("button", { name: "Move to client" }));

    expect(await within(confirm).findByRole("alert")).toHaveTextContent("That didn't move. Try again.");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(within(confirm).getByRole("button", { name: "Move to client" })).toBeEnabled();
  });

  it("undoes a move and gives focus back to the move button", async () => {
    const user = userEvent.setup();
    render(<MoveHost />);

    await user.click(screen.getByRole("button", { name: "Move to client" }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Move to client" }));
    await user.click(await screen.findByRole("button", { name: "Undo moving Example Co to clients" }));

    const again = await screen.findByRole("button", { name: "Move to client" });
    await waitFor(() => expect(again).toHaveFocus());
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("says an undo failed beside it, and shows no Undo without a callback", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <LeadMoveToClient subject="Example Co" moved onMove={() => undefined} onUndo={() => Promise.reject(new Error("no"))} />,
    );

    await user.click(screen.getByRole("button", { name: "Undo moving Example Co to clients" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("That didn't undo. Try again.");

    rerender(<LeadMoveToClient subject="Example Co" moved onMove={() => undefined} />);
    expect(screen.queryByRole("button", { name: /Undo/ })).toBeNull();
  });

  it("keeps a 44px touch target on its buttons", () => {
    render(<LeadMoveToClient subject="Example Co" moved={false} onMove={() => undefined} />);
    expect(screen.getByRole("button", { name: "Move to client" }).className).toContain(
      "pointer-coarse:min-h-[max(44px,2.75rem)]",
    );
  });
});
