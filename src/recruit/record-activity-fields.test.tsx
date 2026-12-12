import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  RecordActivityFields,
  emptyRecordActivity,
  type RecordActivityFieldsProps,
  type RecordActivityValue,
} from "./record-activity-fields";

// Fictional people and messages only.

const TOUCH = "pointer-coarse:min-h-[max(44px,2.75rem)]";

const VALUE: RecordActivityValue = {
  channel: "email",
  direction: "in",
  occurredAt: "2026-12-12T09:30",
  body: "Fictional reply.",
};

/** The fields with a host that holds their value, as a form does. */
function Form({ initial = VALUE, onChange, ...props }: Partial<RecordActivityFieldsProps> & { initial?: RecordActivityValue }) {
  const [value, setValue] = useState(initial);
  return (
    <RecordActivityFields
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

const options = (select: HTMLElement) =>
  within(select).getAllByRole("option").map((option) => [(option as HTMLOptionElement).value, option.textContent]);

describe("emptyRecordActivity", () => {
  it("is a call the recruiter made, at the current minute on their own clock, with nothing said", () => {
    // Local parts, so the same on any machine: 09:05 and 40 seconds.
    expect(emptyRecordActivity(new Date(2026, 11, 12, 9, 5, 40))).toEqual({
      channel: "call",
      direction: "out",
      occurredAt: "2026-12-12T09:05",
      body: "",
    });
    expect(emptyRecordActivity(new Date(2027, 0, 3, 23, 59)).occurredAt).toBe("2027-01-03T23:59");
  });

  it("starts from now when given no time", () => {
    const before = emptyRecordActivity(new Date()).occurredAt;
    const value = emptyRecordActivity();
    const after = emptyRecordActivity(new Date()).occurredAt;
    expect(value.occurredAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    expect(value.occurredAt >= before && value.occurredAt <= after).toBe(true);
  });
});

describe("record activity fields", () => {
  it("labels four fields with stable ids, showing the value", () => {
    const { container } = render(<RecordActivityFields value={VALUE} onChange={() => undefined} />);

    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-slot", "record-activity-fields");
    expect(root).toHaveAttribute("data-channel", "email");

    const channel = screen.getByLabelText("What");
    expect(channel).toHaveAttribute("id", "record-activity-channel");
    expect(channel).toHaveValue("email");
    expect(options(channel)).toEqual([
      ["call", "Call"],
      ["email", "Email"],
      ["linkedin", "LinkedIn message"],
      ["meeting", "Meeting"],
      ["text", "Text message"],
      ["whatsapp", "WhatsApp message"],
    ]);

    const direction = screen.getByLabelText("Direction");
    expect(direction).toHaveAttribute("id", "record-activity-direction");
    expect(direction).toHaveValue("in");
    expect(options(direction)).toEqual([
      ["out", "From you to them"],
      ["in", "From them to you"],
    ]);

    const at = screen.getByLabelText("When");
    expect(at).toHaveAttribute("id", "record-activity-at");
    expect(at).toHaveAttribute("type", "datetime-local");
    expect(at).toHaveValue("2026-12-12T09:30");
    expect(at).not.toHaveAttribute("max");

    const body = screen.getByLabelText("What was said");
    expect(body).toHaveAttribute("id", "record-activity-body");
    expect(body.tagName).toBe("TEXTAREA");
    expect(body).toHaveValue("Fictional reply.");
    expect(body).toHaveAttribute("maxlength", "8000");
    expect(body).toHaveAttribute("rows", "4");

    // Each one-line control is a 44px target on a touchscreen.
    for (const control of [channel, direction, at]) expect(control.className).toContain(TOUCH);
  });

  it("calls back with the whole value when any field changes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Form onChange={onChange} />);

    await user.selectOptions(screen.getByLabelText("What"), "WhatsApp message");
    expect(onChange).toHaveBeenLastCalledWith({ ...VALUE, channel: "whatsapp" });

    await user.selectOptions(screen.getByLabelText("Direction"), "From you to them");
    expect(onChange).toHaveBeenLastCalledWith({ ...VALUE, channel: "whatsapp", direction: "out" });

    fireEvent.change(screen.getByLabelText("When"), { target: { value: "2026-12-11T17:45" } });
    expect(onChange).toHaveBeenLastCalledWith({ ...VALUE, channel: "whatsapp", direction: "out", occurredAt: "2026-12-11T17:45" });

    await user.type(screen.getByLabelText("What was said"), " More.");
    expect(onChange).toHaveBeenLastCalledWith({
      channel: "whatsapp",
      direction: "out",
      occurredAt: "2026-12-11T17:45",
      body: "Fictional reply. More.",
    });
  });

  it("is controlled: it shows the host's value, not what was typed", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RecordActivityFields value={VALUE} onChange={onChange} />);

    await user.selectOptions(screen.getByLabelText("What"), "Call");
    expect(onChange).toHaveBeenCalledWith({ ...VALUE, channel: "call" });
    expect(screen.getByLabelText("What")).toHaveValue("email");
  });

  it("draws no direction for a meeting, and keeps the value's direction for when it is one no longer", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<Form onChange={onChange} />);

    await user.selectOptions(screen.getByLabelText("What"), "Meeting");
    expect(onChange).toHaveBeenLastCalledWith({ ...VALUE, channel: "meeting" });
    expect(container.firstElementChild).toHaveAttribute("data-channel", "meeting");
    expect(screen.queryByLabelText("Direction")).toBeNull();
    expect(document.getElementById("record-activity-direction")).toBeNull();
    // The other three stay.
    expect(screen.getByLabelText("When")).toBeInTheDocument();
    expect(screen.getByLabelText("What was said")).toBeInTheDocument();

    // Editing a meeting leaves the direction as it was.
    await user.type(screen.getByLabelText("What was said"), "!");
    expect(onChange).toHaveBeenLastCalledWith({ ...VALUE, channel: "meeting", body: "Fictional reply.!" });

    await user.selectOptions(screen.getByLabelText("What"), "Call");
    expect(screen.getByLabelText("Direction")).toHaveValue("in");
  });

  it("offers the host's channels in the host's order, and still shows a value outside them", () => {
    const { rerender } = render(
      <RecordActivityFields value={VALUE} onChange={() => undefined} channels={["meeting", "email", "call"]} />,
    );
    expect(options(screen.getByLabelText("What")).map(([value]) => value)).toEqual(["meeting", "email", "call"]);

    // A WhatsApp message being edited where WhatsApp is no longer offered.
    rerender(
      <RecordActivityFields
        value={{ ...VALUE, channel: "whatsapp" }}
        onChange={() => undefined}
        channels={["meeting", "email", "call"]}
      />,
    );
    expect(screen.getByLabelText("What")).toHaveValue("whatsapp");
    expect(options(screen.getByLabelText("What")).map(([value]) => value)).toEqual(["meeting", "email", "call", "whatsapp"]);
  });

  it("prefixes the ids so two forms can share a page", () => {
    render(
      <>
        <RecordActivityFields value={VALUE} onChange={() => undefined} idPrefix="log" />
        <RecordActivityFields value={{ ...VALUE, body: "Second." }} onChange={() => undefined} idPrefix="edit" />
      </>,
    );

    for (const prefix of ["log", "edit"]) {
      for (const field of ["channel", "direction", "at", "body"]) {
        expect(document.querySelectorAll(`#${prefix}-${field}`)).toHaveLength(1);
      }
    }
    expect(screen.getAllByLabelText("What was said").map((field) => field.id)).toEqual(["log-body", "edit-body"]);
    expect(document.getElementById("edit-body")).toHaveValue("Second.");
  });

  it("limits the time and the length of what was said when asked", () => {
    render(<RecordActivityFields value={VALUE} onChange={() => undefined} max="2026-12-12T12:00" maxBodyLength={280} />);
    expect(screen.getByLabelText("When")).toHaveAttribute("max", "2026-12-12T12:00");
    expect(screen.getByLabelText("What was said")).toHaveAttribute("maxlength", "280");
  });

  it("disables its own fields, and leaves the host's alone", () => {
    render(
      <RecordActivityFields
        value={VALUE}
        onChange={() => undefined}
        disabled
        before={<input aria-label="Fictional person search" />}
      />,
    );
    for (const name of ["What", "Direction", "When", "What was said"]) expect(screen.getByLabelText(name)).toBeDisabled();
    expect(screen.getByLabelText("Fictional person search")).toBeEnabled();
  });

  it("shows the host's own field first", () => {
    const { container } = render(
      <RecordActivityFields
        value={VALUE}
        onChange={() => undefined}
        before={<label>Who<input name="who" /></label>}
        id="fictional-form-fields"
        className="mt-2"
      />,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("id", "fictional-form-fields");
    expect(root).toHaveClass("mt-2");
    expect(root.firstElementChild).toHaveTextContent("Who");
    expect(root.children).toHaveLength(5);
  });

  it("takes the host's words for the fields, the directions and the channels", () => {
    render(
      <RecordActivityFields
        value={VALUE}
        onChange={() => undefined}
        channels={["call", "email"]}
        labels={{
          channel: "Kind",
          direction: "Which way",
          occurredAt: "Date and time",
          body: "Summary",
          out: "You reached out",
          in: "They reached out",
          channels: { call: "Phone call" },
        }}
      />,
    );

    expect(options(screen.getByLabelText("Kind"))).toEqual([
      ["call", "Phone call"],
      ["email", "Email"],
    ]);
    expect(options(screen.getByLabelText("Which way"))).toEqual([
      ["out", "You reached out"],
      ["in", "They reached out"],
    ]);
    expect(screen.getByLabelText("Date and time")).toHaveValue("2026-12-12T09:30");
    expect(screen.getByLabelText("Summary")).toHaveValue("Fictional reply.");
  });
});
