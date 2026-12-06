import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ApplicationPipelineBlock, InterviewScheduler, JobStatusBlock, PlacementTermsBlock, type ScheduledInterview } from "../blocks";

const defaults = {
  label: "Portfolio review", scheduledAt: "2027-01-12T16:30:00+02:00",
  interviewer: "Alex Example", location: "Studio",
};
const saved: ScheduledInterview = { ...defaults, id: "17", version: "one", status: "SCHEDULED" };
const base = { candidate: "Sam Example", role: "Designer", defaults, timeZone: "America/New_York" };
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("the interview block", () => {
  it("records a UTC instant, reschedules, then completes the same appointment with feedback", async () => {
    const update = vi.fn();
    function Host() {
      const [appointment, set] = useState<ScheduledInterview | null>(null);
      return <InterviewScheduler {...base} appointment={appointment}
        onSchedule={details => set({ ...saved, ...details })}
        onUpdate={(original, patch) => { update(original, patch); set({ ...original, ...patch, version: "two" }); }} />;
    }
    render(<Host />);
    expect(screen.getByLabelText("Time (UTC)")).toHaveValue("14:30");
    expect(screen.getByText(/America\/New York.*09:30/)).toBeVisible();
    press("Schedule interview");
    expect(await screen.findByText(/09:30/)).toBeVisible();
    press("Edit interview");
    fireEvent.change(screen.getByLabelText("Date (UTC)"), { target: { value: "2027-01-13" } });
    press("Save changes");
    await screen.findByText(/Wed.*09:30/);
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ version: "one" }), expect.objectContaining({ scheduledAt: "2027-01-13T14:30:00.000Z" }));
    press("Record feedback");
    fireEvent.change(screen.getByLabelText(/Feedback from/), { target: { value: "Clear on the brief." } });
    press("Complete interview");
    expect(await screen.findByText("Completed")).toBeVisible();
    expect(screen.getByText("Clear on the brief.")).toBeVisible();
    expect(update).toHaveBeenLastCalledWith(expect.objectContaining({ version: "two" }), { status: "COMPLETED", feedback: "Clear on the brief." });
  });

  it("keeps the draft and the version originally opened across a refresh or failed save", async () => {
    const onUpdate = vi.fn().mockRejectedValue(new Error("Someone changed the appointment."));
    const props = { ...base, onSchedule: vi.fn(), onUpdate };
    const view = render(<InterviewScheduler {...props} appointment={saved} />);
    press("Edit interview");
    fireEvent.change(screen.getByLabelText("Interview name"), { target: { value: "Design review" } });
    view.rerender(<InterviewScheduler {...props} appointment={{ ...saved, version: "two" }} />);
    press("Save changes");
    expect(await screen.findByRole("alert")).toHaveTextContent("Someone changed");
    expect(screen.getByLabelText("Interview name")).toHaveValue("Design review");
    expect(onUpdate).toHaveBeenCalledWith(saved, expect.objectContaining({ label: "Design review" }));
  });

  it("asks before cancelling and waits for the host before allowing a second save", async () => {
    let done!: () => void;
    const onUpdate = vi.fn(() => new Promise<void>(resolve => { done = resolve; }));
    render(<InterviewScheduler {...base} appointment={saved} onSchedule={vi.fn()} onUpdate={onUpdate} />);
    press("Cancel interview");
    press("Go back");
    expect(onUpdate).not.toHaveBeenCalled();
    press("Cancel interview");
    press("Confirm cancellation");
    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
    done();
    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith(saved, { status: "CANCELLED" }));
    await screen.findByRole("button", { name: "Edit interview" });
  });

  it("shows a rejected close and leaves the job open", async () => {
    render(<JobStatusBlock title="Designer" client="Example Studio" statusLabel="Open" onClose={() => Promise.reject(new Error())} />);
    press("Close job");
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t close");
    expect(screen.getByText("Open")).toBeVisible();
  });
});

describe("the interview block in the recruiter's own zone", () => {
  const london = { ...base, entryTimeZone: "Europe/London" };
  const field = (name: string) => screen.getByLabelText(`${name} (Europe/London)`);
  const type = (name: string, value: string) => fireEvent.change(field(name), { target: { value } });

  it("takes and shows the date and time in that zone, and hands the host the instant", async () => {
    const onSchedule = vi.fn();
    const onUpdate = vi.fn();
    function Host() {
      const [appointment, set] = useState<ScheduledInterview | null>(null);
      return <InterviewScheduler {...london} defaults={{ ...defaults, scheduledAt: "2027-07-12T13:00:00Z" }}
        appointment={appointment}
        onSchedule={details => { onSchedule(details); set({ ...saved, ...details }); }}
        onUpdate={(original, patch) => { onUpdate(patch); set({ ...original, ...patch, version: "two" }); }} />;
    }
    render(<Host />);
    // 13:00 UTC in July is two in the afternoon in London, and the fields say whose clock it is.
    expect(field("Date")).toHaveValue("2027-07-12");
    expect(field("Time")).toHaveValue("14:00");
    expect(screen.queryByLabelText("Time (UTC)")).toBeNull();
    // The second clock still follows what is typed.
    expect(screen.getByText(/America\/New York · .*09:00/)).toBeVisible();
    type("Time", "15:30");
    expect(screen.getByText(/America\/New York · .*10:30/)).toBeVisible();
    press("Schedule interview");

    // Booked: the recruiter's clock first, the second clock under it, and no UTC line.
    expect(await screen.findByText(/15:30 BST/)).toBeVisible();
    expect(screen.getByText(/America\/New York · .*10:30/)).toBeVisible();
    expect(screen.queryByText(/14:30 UTC/)).toBeNull();
    expect(onSchedule).toHaveBeenCalledWith(expect.objectContaining({ scheduledAt: "2027-07-12T14:30:00.000Z" }));
    expect(document.querySelector("time")).toHaveAttribute("datetime", "2027-07-12T14:30:00.000Z");

    // Editing starts from the same wall clock, and a winter date is an hour nearer UTC.
    press("Edit interview");
    expect(field("Time")).toHaveValue("15:30");
    type("Date", "2027-12-13");
    press("Save changes");
    expect(await screen.findByText(/15:30 GMT/)).toBeVisible();
    expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ scheduledAt: "2027-12-13T15:30:00.000Z" }));
  });

  it("shows an explicitly requested UTC second clock while editing and after booking", () => {
    const appointment = { ...saved, scheduledAt: "2027-07-12T13:30:00.000Z" };
    render(<InterviewScheduler {...london} appointment={appointment} onSchedule={vi.fn()} onUpdate={vi.fn()}
      timeZone="UTC" timeZoneLabel="Coordinator" />);
    expect(screen.getByText(/Coordinator · .*13:30 UTC/)).toBeVisible();
    press("Edit interview");
    expect(field("Time")).toHaveValue("14:30");
    expect(screen.getByText(/Coordinator · .*13:30 UTC/)).toBeVisible();
  });

  it("refuses a time the clocks skip, and books the one typed in its place", async () => {
    const onSchedule = vi.fn();
    render(<InterviewScheduler {...london} appointment={null} onSchedule={onSchedule} />);
    // London's clocks go from 01:00 straight to 02:00 on 28 March 2027.
    type("Date", "2027-03-28");
    type("Time", "01:30");
    const why = /01:30 doesn’t exist on that date in Europe\/London/;
    expect(screen.getByText(why)).toBeVisible();
    press("Schedule interview");
    expect(await screen.findByRole("alert")).toHaveTextContent(why);
    expect(onSchedule).not.toHaveBeenCalled();
    // Nothing typed is lost to the refusal.
    expect(screen.getByLabelText("Interview name")).toHaveValue("Portfolio review");

    type("Time", "02:30");
    // The line under the fields goes with the time; the refusal stays until the next save.
    expect(screen.getAllByText(why)).toEqual([screen.getByRole("alert")]);
    press("Schedule interview");
    await waitFor(() => expect(onSchedule).toHaveBeenCalledWith(expect.objectContaining({ scheduledAt: "2027-03-28T01:30:00.000Z" })));
  });

  it("books the first of a time the clocks show twice, and says so", async () => {
    const onSchedule = vi.fn();
    render(<InterviewScheduler {...london} appointment={null} onSchedule={onSchedule} />);
    // London's clocks go from 02:00 back to 01:00 on 31 October 2027.
    type("Date", "2027-10-31");
    type("Time", "01:30");
    expect(screen.getByText(/happens twice on that date.*This is the first: .*01:30 BST/)).toBeVisible();
    press("Schedule interview");
    await waitFor(() => expect(onSchedule).toHaveBeenCalledWith(expect.objectContaining({ scheduledAt: "2027-10-31T00:30:00.000Z" })));
  });

  it("leaves an interview booked for the second of the two where it is, until its time changes", async () => {
    const second = { ...saved, scheduledAt: "2027-10-31T01:30:00.000Z" };
    const onUpdate = vi.fn();
    render(<InterviewScheduler {...london} appointment={second} onSchedule={vi.fn()} onUpdate={onUpdate} />);
    expect(screen.getByText(/01:30 GMT/)).toBeVisible();
    press("Edit interview");
    expect(field("Time")).toHaveValue("01:30");
    expect(screen.getByText(/This is the second: .*01:30 GMT/)).toBeVisible();
    fireEvent.change(screen.getByLabelText("Interview name"), { target: { value: "Design review" } });
    press("Save changes");
    await waitFor(() => expect(onUpdate).toHaveBeenCalledWith(second, expect.objectContaining({
      label: "Design review", scheduledAt: "2027-10-31T01:30:00.000Z",
    })));
  });

  it("takes the host's wording for every fixed part", async () => {
    const labels = {
      scheduleTitle: "Book a fictional chat", schedule: "Book it", name: "Chat name",
      date: (zone: string) => `Day, ${zone} time`, time: () => "Clock time",
      interviewer: "Host", locationField: "Room", location: "Room", scheduled: "Booked",
      edit: "Change chat", save: "Keep changes", recordFeedback: "Add notes", cancel: "Call it off",
      cancelTitle: "Call this chat off?", cancelDescription: (name: string) => `${name} will be told.`,
      confirmCancel: "Yes, call it off", back: "Not now", feedbackTitle: "Notes", complete: "Done",
      feedbackFrom: (name: string | null) => `Notes from ${name}`, feedback: "Notes", missingFeedback: "Write a note first.",
    };
    function Host() {
      const [appointment, set] = useState<ScheduledInterview | null>(null);
      return <InterviewScheduler {...london} labels={labels} appointment={appointment}
        onSchedule={details => set({ ...saved, ...details })}
        onUpdate={(original, patch) => set({ ...original, ...patch })} />;
    }
    render(<Host />);
    expect(screen.getByRole("heading", { name: "Book a fictional chat" })).toBeVisible();
    for (const name of ["Chat name", "Day, Europe/London time", "Clock time", "Host", "Room"]) {
      expect(screen.getByLabelText(name)).toBeVisible();
    }
    press("Book it");
    expect(await screen.findByText("Booked")).toBeVisible();
    for (const term of ["Host", "Room"]) expect(screen.getByText(term)).toBeVisible();
    press("Call it off");
    expect(screen.getByRole("heading", { name: "Call this chat off?" })).toBeVisible();
    expect(screen.getByText("Sam Example will be told.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Yes, call it off" })).toBeVisible();
    press("Not now");
    press("Change chat");
    expect(screen.getByRole("heading", { name: "Change chat" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Keep changes" })).toBeVisible();
    press("Not now");
    press("Add notes");
    expect(screen.getByLabelText("Notes from Alex Example")).toBeVisible();
    expect(screen.getByRole("button", { name: "Done" })).toBeVisible();
    // The field is required, so only a form sent past the browser's own check gets here.
    fireEvent.submit(screen.getByLabelText("Notes from Alex Example").closest("form")!);
    expect(await screen.findByRole("alert")).toHaveTextContent("Write a note first.");
  });
});

describe("offer terms", () => {
  it("draws the fee only when there is one", () => {
    const view = render(<PlacementTermsBlock candidate={base.candidate} role="Designer" salary="£50,000" fee="£5,000" />);
    expect(screen.getByText("Agency fee")).toBeVisible();
    expect(screen.getByText("£5,000")).toBeVisible();
    // An in-house hire has no agency fee: no row, and nothing in its place.
    view.rerender(<PlacementTermsBlock candidate={base.candidate} role="Designer" salary="£50,000" startDate="1 March 2027" />);
    expect(screen.queryByText("Agency fee")).toBeNull();
    expect(screen.getAllByRole("term").map(term => term.textContent)).toEqual(["Annual salary", "Start date"]);
  });
});

describe("workflow profile media", () => {
  it("keeps the original pipeline until a candidate is supplied", () => {
    const view = render(<ApplicationPipelineBlock rows={[]} />);
    expect(view.container.querySelector('[data-slot="candidate-profile-header"]')).toBeNull();
    view.rerender(<ApplicationPipelineBlock rows={[]} profile={{ name: base.candidate }} />);
    expect(screen.getByRole("heading", { name: base.candidate })).toBeVisible();
    expect(screen.getByText("SE")).toBeVisible();
    expect(view.container.querySelector('[data-slot="candidate-cover-stock"]')).toBeInTheDocument();
  });

  it("shows a supplied profile banner, falls back on failure and can show a replacement", () => {
    const media = (bannerUrl: string) => <PlacementTermsBlock candidate={base.candidate} role="Designer"
      salary="£50,000" fee="£5,000" candidateMedia={{ bannerUrl }} />;
    const view = render(media("/covers/one.jpg"));
    const first = view.container.querySelector('img[src="/covers/one.jpg"]')!;
    expect(first).toHaveAttribute("alt", "");
    fireEvent.error(first);
    expect(view.container.querySelector('[data-slot="candidate-cover-stock"]')).toBeVisible();
    view.rerender(media("/covers/two.jpg"));
    expect(view.container.querySelector('img[src="/covers/two.jpg"]')).toBeVisible();
    expect(screen.getByText("£50,000")).toBeVisible();
  });

  it("keeps the candidate visible when editing an interview", () => {
    render(<InterviewScheduler {...base} appointment={saved} candidateMedia={{}}
      onSchedule={vi.fn()} onUpdate={vi.fn()} />);
    press("Edit interview");
    expect(screen.getByRole("heading", { name: base.candidate })).toBeVisible();
    expect(screen.getByLabelText("Date (UTC)")).toBeVisible();
  });
});
