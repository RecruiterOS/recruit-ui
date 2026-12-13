import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Mail, Phone } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import type { LeadContactChannel } from "./lead-header";
import { RecordActivityUndo, RecordQuickActions } from "./record-activity-actions";
import {
  RecordFollowUpCard,
  RecordFollowUpRow,
  type RecordFollowUpCardProps,
  type RecordFollowUpChoice,
} from "./record-follow-up";

// Fictional people, companies and messages only.

const TOUCH = "pointer-coarse:min-h-[max(44px,2.75rem)]";
const TOUCH_WITHIN = "pointer-coarse:[&_button]:min-h-[max(44px,2.75rem)]";
const WRAP = "[overflow-wrap:anywhere]";

const LONG = "Alexandria-Wilhelmina-Sample-Example-Fictional-Hyphenated-Surname-That-Never-Breaks";

const CHANNELS: LeadContactChannel[] = [
  { kind: "email", label: "Email", value: "alex.sample@example.com", href: "mailto:alex.sample@example.com", copyText: "alex.sample@example.com", icon: Mail },
  { kind: "phone", label: "Phone", value: "01632 960000", href: "tel:01632960000", icon: Phone },
];

const CARD: RecordFollowUpCardProps = {
  name: "Alex Sample",
  headline: "VP Sales at Northwind Example",
  about: "Head of Sales at Northwind Example · Interviewing · +1 more",
  reason: { step: "They replied 2 days ago: answer them", urgency: "now" },
  lastContact: "Last contact: marked as contacted on a job, with no message saved · 3 days ago",
  messages: [
    { id: "m2", label: "LinkedIn message from them", when: "2 days ago", body: "Happy to talk.\nTuesday works for me." },
    { id: "m1", label: "LinkedIn message to them", when: "5 days ago" },
  ],
  channels: CHANNELS,
  draft: {
    title: "Draft by your agent",
    when: "1 hour ago",
    message: "Hi Alex, Tuesday at ten suits me.",
    subject: "Tuesday at ten",
    email: "Dear Alex,\n\nTuesday at ten suits me.",
  },
};

function deferred() {
  let resolve: () => void = () => undefined;
  let reject: (cause: Error) => void = () => undefined;
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

const card = () => document.querySelector<HTMLElement>("[data-slot='record-follow-up-card']")!;
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot='${name}']`);

describe("record follow-up card", () => {
  it("is an article named by the person, laid out as a review card is", () => {
    const { container } = render(<RecordFollowUpCard {...CARD} id="fictional-follow-up" />);

    const root = container.firstElementChild!;
    expect(screen.getByRole("article", { name: "Alex Sample" })).toBe(root);
    expect(root).toHaveAttribute("data-slot", "record-follow-up-card");
    expect(root).toHaveAttribute("data-urgency", "now");
    expect(root).not.toHaveAttribute("data-done");
    expect(root).toHaveAttribute("id", "fictional-follow-up");
    // The review card's own parts, in its order: the cover and header, the details, why, the foot.
    const parts = ["candidate-review-card-facts", "candidate-review-card-insight", "record-follow-up-draft"].map((name) => slot(name)!);
    expect(slot("candidate-review-card-content")).not.toBeNull();
    expect(parts[0]!.compareDocumentPosition(parts[1]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(parts[1]!.compareDocumentPosition(parts[2]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("says who they are, what they are on and why to contact them, with the urgency in words", () => {
    render(<RecordFollowUpCard {...CARD} />);

    expect(screen.getByRole("heading", { level: 3, name: "Alex Sample" })).toBeInTheDocument();
    expect(screen.getByText("VP Sales at Northwind Example")).toBeInTheDocument();
    // What they are on and the last contact are rows of the details, each under its label.
    const details = slot("candidate-review-card-facts")!;
    // Words, not figures: every value starts on one edge beside its label.
    expect(details.querySelector("dl")).toHaveAttribute("data-layout", "columns");
    expect(within(details).getByText("On")).toBeInTheDocument();
    expect(within(details).getByText("Head of Sales at Northwind Example · Interviewing · +1 more")).toBeInTheDocument();
    expect(within(details).getByText("Last contact")).toBeInTheDocument();
    expect(within(details).getByText(/^Last contact: marked as contacted on a job/)).toBeInTheDocument();
    // Beside the name already: the face is hidden from a screen reader.
    expect(within(card()).getByText("AS").parentElement).toHaveAttribute("aria-hidden", "true");

    // Why sits on the review card's own panel, under its heading.
    const why = slot("candidate-review-card-insight")!;
    expect(why).toHaveTextContent(/^Why now/);
    const reason = within(why).getByText(/answer them/).closest<HTMLElement>("[data-slot='record-next-step']")!;
    expect(reason).toHaveAttribute("data-urgency", "now");
    expect(reason).toHaveTextContent("Act now: They replied 2 days ago: answer them");
    // Body-sized and wrapping, not a card's one cut line.
    expect(within(reason).getByText(/answer them/)).not.toHaveClass("truncate");
  });

  it("lists the last things said in the order given, each with when and what", () => {
    render(<RecordFollowUpCard {...CARD} />);

    const list = screen.getByRole("list", { name: "Last messages" });
    expect(list).toHaveAttribute("data-slot", "record-follow-up-messages");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("LinkedIn message from them · 2 days ago");
    const body = within(items[0]!).getByText(/Tuesday works for me/);
    // Kept as written, cut to four lines, and broken where it must be.
    expect(body).toHaveClass("whitespace-pre-wrap", "line-clamp-4", WRAP);
    // One with nothing said is its line alone.
    expect(items[1]).toHaveTextContent(/^LinkedIn message to them · 5 days ago$/);
    expect(items[1]!.children).toHaveLength(1);
  });

  it("offers the ways to reach them: an icon link each in the header, and each address a row to open or copy", () => {
    render(<RecordFollowUpCard {...CARD} labels={{ channels: { group: "Reach Alex" } }} />);

    const icons = within(card()).getByRole("group", { name: "Reach Alex" });
    expect(icons).toHaveAttribute("data-slot", "candidate-header-actions");
    expect(within(icons).getByRole("link", { name: "Email: Alex Sample" }).className).toContain(TOUCH);
    expect(within(icons).getByRole("link", { name: "Email: Alex Sample" })).toHaveAttribute("href", "mailto:alex.sample@example.com");
    expect(within(icons).getByRole("link", { name: "Phone: Alex Sample" })).toHaveAttribute("href", "tel:01632960000");

    const details = slot("candidate-review-card-facts")!;
    const email = details.querySelector<HTMLElement>("[data-slot='record-follow-up-channel'][data-channel='email']")!;
    expect(within(email).getByRole("link", { name: "alex.sample@example.com" })).toHaveAttribute("href", "mailto:alex.sample@example.com");
    expect(within(email).getByRole("button", { name: "Copy Email" }).className).toContain(TOUCH);
    const phone = details.querySelector<HTMLElement>("[data-slot='record-follow-up-channel'][data-channel='phone']")!;
    expect(within(phone).getByRole("link", { name: "01632 960000" })).toHaveAttribute("href", "tel:01632960000");
    // No Copy without something to copy.
    expect(within(phone).queryByRole("button")).toBeNull();
  });

  it("gives a channel with no address an icon link and no row", () => {
    render(
      <RecordFollowUpCard
        name="Mei Example"
        reason={{ step: "Call" }}
        channels={[{ kind: "profile", label: "LinkedIn", href: "https://example.com/in/mei", icon: Mail }]}
      />,
    );
    const link = screen.getByRole("link", { name: "LinkedIn: Mei Example" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(slot("record-follow-up-channel")).toBeNull();
    expect(slot("candidate-review-card-facts")).toBeNull();
  });

  it("shows the draft whole with a Copy, and its email version behind a toggle", async () => {
    const user = userEvent.setup();
    render(<RecordFollowUpCard {...CARD} />);

    const draft = slot("record-follow-up-draft")!;
    expect(draft).toHaveTextContent("Draft by your agent · 1 hour ago");
    expect(within(draft).getByText("Hi Alex, Tuesday at ten suits me.")).toBeInTheDocument();
    // No edit callback, no edit button.
    expect(within(draft).queryByRole("button", { name: "Edit draft" })).toBeNull();

    await user.click(within(draft).getByRole("button", { name: "Copy message" }));
    expect(await navigator.clipboard.readText()).toBe("Hi Alex, Tuesday at ten suits me.");
    expect(await within(draft).findByRole("button", { name: "Copied" })).toBeInTheDocument();

    const toggle = within(draft).getByRole("button", { name: "Email version" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle.className).toContain(TOUCH);
    expect(within(draft).queryByRole("button", { name: "Copy email" })).toBeNull();
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(within(draft).getByText("Tuesday at ten")).toBeInTheDocument();
    await user.click(within(draft).getByRole("button", { name: "Copy subject" }));
    expect(await navigator.clipboard.readText()).toBe("Tuesday at ten");
    await user.click(within(draft).getByRole("button", { name: "Copy email" }));
    expect(await navigator.clipboard.readText()).toBe("Dear Alex,\n\nTuesday at ten suits me.");
  });

  it("shows a subject over the message when the draft is itself an email, and has no email version without an email", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <RecordFollowUpCard {...CARD} draft={{ title: "Your draft", message: "Hi Alex.", subject: "A subject with no email" }} />,
    );
    expect(slot("record-follow-up-draft")).toHaveTextContent(/^Your draft/);
    expect(slot("record-follow-up-draft")).not.toHaveTextContent("·");
    expect(screen.queryByRole("button", { name: "Email version" })).toBeNull();
    // The draft is an email: its subject comes first, with a Copy of its own, and the message is shown once.
    const subject = screen.getByText("A subject with no email");
    const message = screen.getByText("Hi Alex.");
    expect(subject.compareDocumentPosition(message) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy subject" })).toBeInTheDocument();
    expect(screen.getAllByText("Hi Alex.")).toHaveLength(1);

    rerender(<RecordFollowUpCard {...CARD} draft={{ title: "Your draft", message: "Hi Alex.", email: "Dear Alex." }} />);
    await user.click(screen.getByRole("button", { name: "Email version" }));
    expect(screen.getByRole("button", { name: "Copy email" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Copy subject" })).toBeNull();
  });

  it("opens the person and edits the draft through the host's callbacks", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const onEdit = vi.fn();
    render(<RecordFollowUpCard {...CARD} onOpen={onOpen} draft={{ ...CARD.draft!, onEdit }} />);

    // A press on the card's own words opens the person, and a keyboard reaches the same through the card's button.
    await user.click(screen.getByText("VP Sales at Northwind Example"));
    expect(onOpen).toHaveBeenCalledTimes(1);
    screen.getByRole("button", { name: "Open Alex Sample" }).focus();
    await user.keyboard("{Enter}");
    expect(onOpen).toHaveBeenCalledTimes(2);
    // The host isn't handed the click.
    expect(onOpen).toHaveBeenLastCalledWith();

    const edit = screen.getByRole("button", { name: "Edit draft" });
    expect(edit.className).toContain(TOUCH);
    await user.click(edit);
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith();
  });

  it("draws the host's actions and logging, every button of theirs a touch target", async () => {
    const user = userEvent.setup();
    const onSkip = vi.fn();
    const onCalled = vi.fn();
    render(
      <RecordFollowUpCard
        {...CARD}
        actions={
          <>
            <button type="button">Set next step</button>
            <button type="button" onClick={onSkip}>Skip</button>
          </>
        }
        log={<RecordQuickActions label="Log" actions={[{ id: "called", label: "Called", icon: Phone, onSelect: onCalled }]} />}
      />,
    );

    const actions = slot("record-follow-up-actions")!;
    expect(actions).toHaveClass("flex-row", "flex-wrap");
    expect(actions.className).toContain(TOUCH_WITHIN);
    await user.click(within(actions).getByRole("button", { name: "Skip" }));
    expect(onSkip).toHaveBeenCalledTimes(1);

    const log = slot("record-follow-up-log")!;
    expect(log.className).toContain(TOUCH_WITHIN);
    await user.click(within(within(log).getByRole("group", { name: "Log" })).getByRole("button", { name: "Called" }));
    expect(onCalled).toHaveBeenCalledTimes(1);
    // In order: the draft, then the foot, with the logging first and the other buttons at its far end.
    expect(slot("record-follow-up-draft")!.compareDocumentPosition(log) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(log.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const foot = slot("candidate-review-action-row")!;
    expect(foot).toContainElement(log);
    expect(slot("candidate-review-action-row-trailing")).toContainElement(actions);
  });

  it("shows the notice in place of the draft, the actions and the logging once the person is dealt with", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    render(
      <RecordFollowUpCard
        {...CARD}
        actions={<button type="button">Skip</button>}
        log={<button type="button">Called</button>}
        notice={
          <>
            <span>Logged a call</span>
            <RecordActivityUndo subject="Logged a call" onUndo={onUndo} />
          </>
        }
      />,
    );

    expect(card()).toHaveAttribute("data-done", "true");
    const notice = slot("record-follow-up-notice")!;
    expect(notice).toHaveTextContent("Logged a call");
    // The words and their Undo on one line, which wraps.
    expect(notice).toHaveClass("flex-row", "flex-wrap", "items-center");
    expect(notice.className).toContain(TOUCH_WITHIN);
    expect(slot("record-follow-up-draft")).toBeNull();
    expect(slot("record-follow-up-actions")).toBeNull();
    expect(slot("record-follow-up-log")).toBeNull();
    expect(screen.queryByRole("button", { name: "Skip" })).toBeNull();
    // Who they are, why, what was said and how to reach them stay.
    expect(slot("record-next-step")).not.toBeNull();
    expect(slot("record-follow-up-messages")).not.toBeNull();
    expect(slot("candidate-header-actions")).not.toBeNull();
    expect(slot("record-follow-up-channel")).not.toBeNull();

    await user.click(within(notice).getByRole("button", { name: "Undo: Logged a call" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it("is the name and the reason alone when given nothing else", () => {
    render(<RecordFollowUpCard name="Mei Example" reason={{ step: "Waiting for a reply", urgency: "waiting" }} />);

    expect(card()).toHaveAttribute("data-urgency", "waiting");
    expect(screen.getByRole("heading", { name: "Mei Example" })).toBeInTheDocument();
    expect(within(card()).getByText("ME")).toBeInTheDocument();
    expect(card()).toHaveTextContent(/^MEMei ExampleWhy nowWaiting for a reply$/);
    expect(within(card()).queryByRole("button")).toBeNull();
    expect(within(card()).queryByRole("list")).toBeNull();
    for (const name of ["messages", "draft", "actions", "log", "notice", "channel"]) {
      expect(slot(`record-follow-up-${name}`)).toBeNull();
    }
    for (const name of ["candidate-review-card-facts", "candidate-header-actions", "candidate-review-action-row"]) {
      expect(slot(name)).toBeNull();
    }
  });

  it("defaults the urgency to none, and passes the reason's due time on", () => {
    render(
      <RecordFollowUpCard
        name="Mei Example"
        reason={{ step: "Send the follow-up", due: "Thu 10:00", dueDateTime: "2026-12-17T10:00:00Z" }}
      />,
    );
    expect(card()).toHaveAttribute("data-urgency", "none");
    const due = within(slot("record-next-step")!).getByText("Thu 10:00");
    expect(due.tagName).toBe("TIME");
    expect(due).toHaveAttribute("datetime", "2026-12-17T10:00:00Z");
  });

  it("draws the host's avatar or the person's photo in place of initials", () => {
    const { rerender } = render(
      <RecordFollowUpCard name="Mei Example" reason={{ step: "Call" }} avatar={<span data-testid="face">Fictional face</span>} />,
    );
    expect(screen.getByTestId("face")).toBeInTheDocument();
    expect(within(card()).queryByText("ME")).toBeNull();

    // The kit avatar shows initials until the photo loads; it takes the photo either way.
    rerender(<RecordFollowUpCard name="Mei Example" reason={{ step: "Call" }} photoUrl="https://example.com/mei.jpg" />);
    expect(within(card()).getByText("ME")).toBeInTheDocument();
  });

  it("puts the name at the level the page asks for, at one size", () => {
    const { rerender } = render(<RecordFollowUpCard name="Mei Example" reason={{ step: "Call" }} />);
    const size = screen.getByRole("heading", { level: 3 }).className;
    rerender(<RecordFollowUpCard name="Mei Example" reason={{ step: "Call" }} titleLevel={2} />);
    expect(screen.getByRole("heading", { level: 2, name: "Mei Example" }).className).toBe(size);
  });

  it("breaks a long name, headline, line and message rather than widening the card", () => {
    render(
      <RecordFollowUpCard
        name={LONG}
        headline={LONG}
        about={LONG}
        reason={{ step: "Call" }}
        lastContact={LONG}
        messages={[{ id: "m", label: LONG, body: LONG }]}
        channels={[{ kind: "email", label: "Email", value: `${LONG}@example.com`, href: `mailto:${LONG}@example.com`, icon: Mail }]}
        draft={{ title: LONG, message: LONG }}
        onOpen={() => undefined}
      />,
    );

    const heading = screen.getByRole("heading", { name: LONG });
    expect(within(heading).getByText(LONG)).toHaveClass(WRAP);
    // The column the name sits in can shrink below its words.
    expect(heading.parentElement).toHaveClass("min-w-0");
    expect(within(heading.parentElement!).getAllByText(LONG)[1]).toHaveClass(WRAP);

    const details = slot("candidate-review-card-facts")!;
    for (const line of within(details).getAllByText(LONG)) expect(line).toHaveClass(WRAP);
    expect(within(details).getByText(`${LONG}@example.com`)).toHaveClass(WRAP, "min-w-0");
    const [message] = within(slot("record-follow-up-messages")!).getAllByRole("listitem");
    for (const line of message!.children) expect(line).toHaveClass(WRAP);
    expect(slot("record-follow-up-draft")).toHaveClass(WRAP);
    // The drafted message wraps in the kit's block.
    expect(within(slot("record-follow-up-draft")!).getByText(LONG, { selector: "pre" })).toHaveClass("whitespace-pre-wrap", "break-words");
  });

  it("keeps a click on any control inside it from opening the card and from a clickable parent", async () => {
    const user = userEvent.setup();
    const onParent = vi.fn();
    const onCard = vi.fn();
    const onHostAction = vi.fn();
    render(
      <div onClick={onParent}>
        <RecordFollowUpCard
          {...CARD}
          onOpen={onCard}
          draft={{ ...CARD.draft!, onEdit: () => undefined }}
          // A host button that forgets to stop the click itself.
          actions={<button type="button" onClick={onHostAction}>Skip</button>}
        />
      </div>,
    );

    await user.click(screen.getByRole("link", { name: "Email: Alex Sample" }));
    await user.click(screen.getByRole("link", { name: "alex.sample@example.com" }));
    await user.click(screen.getByRole("button", { name: "Edit draft" }));
    await user.click(screen.getByRole("button", { name: "Copy message" }));
    await user.click(screen.getByRole("button", { name: "Email version" }));
    await user.click(screen.getByRole("button", { name: "Copy email" }));
    await user.click(screen.getByRole("button", { name: "Copy Email" }));
    await user.click(screen.getByRole("button", { name: "Skip" }));
    expect(onHostAction).toHaveBeenCalledTimes(1);
    expect(onCard).not.toHaveBeenCalled();
    expect(onParent).not.toHaveBeenCalled();

    // A click on the card's own words is the card's, and the parent's.
    await user.click(screen.getByText("VP Sales at Northwind Example"));
    expect(onCard).toHaveBeenCalledTimes(1);
    expect(onParent).toHaveBeenCalledTimes(1);
  });

  it("takes the host's words for every fixed part", async () => {
    const user = userEvent.setup();
    render(
      <RecordFollowUpCard
        {...CARD}
        reason={{ step: "Answer them", urgency: "overdue" }}
        onOpen={() => undefined}
        draft={{ ...CARD.draft!, onEdit: () => undefined }}
        labels={{
          openName: (name) => `View ${name}'s record`,
          about: "Working on",
          lastContact: "Last spoke",
          why: "Reason",
          reach: (label, name) => `${label} for ${name}`,
          messages: "What was said",
          editDraft: "Change",
          copyMessage: "Copy it",
          copied: "Done",
          emailVersion: "As an email",
          copySubject: "Copy the subject",
          copyEmail: "Copy the email",
          reason: { urgency: { overdue: "Late" } },
        }}
      />,
    );

    expect(screen.getByRole("button", { name: "View Alex Sample's record" })).toBeInTheDocument();
    expect(screen.getByText("Working on")).toBeInTheDocument();
    expect(screen.getByText("Last spoke")).toBeInTheDocument();
    expect(slot("candidate-review-card-insight")).toHaveTextContent(/^Reason/);
    expect(screen.getByRole("link", { name: "Email for Alex Sample" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "What was said" })).toBeInTheDocument();
    expect(slot("record-next-step")).toHaveTextContent("Late: Answer them");
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Copy it" }));
    expect(await screen.findByRole("button", { name: "Done" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "As an email" }));
    expect(screen.getByRole("button", { name: "Copy the subject" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy the email" })).toBeInTheDocument();
  });
});

describe("record follow-up row", () => {
  const choices = (overrides: Partial<Record<"bump" | "drop", () => unknown>> = {}): RecordFollowUpChoice[] => [
    { id: "bump", label: "Bump once more", onSelect: overrides.bump ?? (() => undefined), isSuggested: true },
    { id: "drop", label: "Let it go", onSelect: overrides.drop ?? (() => undefined) },
  ];
  const row = () => document.querySelector<HTMLElement>("[data-slot='record-follow-up-row']")!;

  it("says who has not answered and offers the choices, the suggested one drawn as the default button", async () => {
    const user = userEvent.setup();
    const bump = vi.fn();
    const { container } = render(
      <RecordFollowUpRow
        name="Alex Sample"
        company="Northwind Example"
        detail="Head of Sales · 2 messages, no reply · last 9 days ago"
        choices={choices({ bump })}
      />,
    );

    expect(container.firstElementChild).toBe(row());
    expect(row().tagName).toBe("DIV");
    expect(row()).toHaveTextContent("Alex Sample · Northwind Example");
    expect(row()).toHaveTextContent("Head of Sales · 2 messages, no reply · last 9 days ago");
    // A rule over it, with room under the rule.
    expect(row()).toHaveClass("border-t", "pt-3");

    const buttons = within(row()).getAllByRole("button");
    // Named for the person too, so two rows' buttons aren't told apart by position.
    expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
      "Bump once more: Alex Sample",
      "Let it go: Alex Sample",
    ]);
    expect(buttons.map((button) => button.textContent)).toEqual(["Bump once more", "Let it go"]);
    expect(buttons.map((button) => button.dataset.choice)).toEqual(["bump", "drop"]);
    expect(buttons.map((button) => button.dataset.variant)).toEqual(["default", "outline"]);
    expect(buttons[0]).toHaveAttribute("data-suggested", "true");
    expect(buttons[1]).not.toHaveAttribute("data-suggested");
    for (const button of buttons) expect(button.className).toContain(TOUCH);

    await user.click(buttons[0]!);
    expect(bump).toHaveBeenCalledTimes(1);
    expect(bump).toHaveBeenCalledWith();
  });

  it("holds every button on the row, with a spinner on the one chosen, until its promise settles", async () => {
    const user = userEvent.setup();
    const pending = deferred();
    render(<RecordFollowUpRow name="Alex Sample" choices={choices({ drop: () => pending.promise })} />);

    const bump = screen.getByRole("button", { name: "Bump once more: Alex Sample" });
    const drop = screen.getByRole("button", { name: "Let it go: Alex Sample" });
    expect(row()).not.toHaveAttribute("aria-busy");
    await user.click(drop);
    expect(row()).toHaveAttribute("aria-busy", "true");
    expect(drop).toBeDisabled();
    expect(bump).toBeDisabled();
    expect(drop).toHaveAttribute("aria-busy", "true");
    expect(bump).not.toHaveAttribute("aria-busy");
    expect(drop.querySelector("svg")).toHaveClass("animate-spin");
    expect(bump.querySelector("svg")).toBeNull();

    pending.resolve();
    await waitFor(() => expect(drop).toBeEnabled());
    expect(bump).toBeEnabled();
    expect(row()).not.toHaveAttribute("aria-busy");
    expect(drop.querySelector("svg")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("says a choice failed under the row, and clears it on the next try", async () => {
    const user = userEvent.setup();
    const second = deferred();
    const bump = vi
      .fn<() => unknown>()
      .mockImplementationOnce(() => Promise.reject(new Error("Fictional outage")))
      .mockImplementationOnce(() => second.promise);
    render(<RecordFollowUpRow name="Alex Sample" choices={choices({ bump })} />);

    const button = screen.getByRole("button", { name: "Bump once more: Alex Sample" });
    await user.click(button);
    expect(await within(row()).findByRole("alert")).toHaveTextContent("That didn't save. Try again.");
    expect(button).toBeEnabled();

    await user.click(button);
    expect(screen.queryByRole("alert")).toBeNull();
    second.resolve();
    await waitFor(() => expect(button).toBeEnabled());
  });

  it("says so when a choice throws, in the host's words", async () => {
    const user = userEvent.setup();
    render(
      <RecordFollowUpRow
        name="Alex Sample"
        choices={choices({
          drop: () => {
            throw new Error("Fictional refusal");
          },
        })}
        labels={{ failed: (cause) => `Not saved: ${(cause as Error).message}` }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Let it go: Alex Sample" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Not saved: Fictional refusal");
  });

  it("keeps a button's click from a clickable parent", async () => {
    const user = userEvent.setup();
    const onParent = vi.fn();
    render(
      <div onClick={onParent}>
        <RecordFollowUpRow name="Alex Sample" choices={choices()} />
      </div>,
    );

    await user.click(screen.getByRole("button", { name: "Let it go: Alex Sample" }));
    expect(onParent).not.toHaveBeenCalled();
    await user.click(screen.getByText("Alex Sample"));
    expect(onParent).toHaveBeenCalledTimes(1);
  });

  it("leaves a disabled choice alone", async () => {
    const user = userEvent.setup();
    const drop = vi.fn();
    render(
      <RecordFollowUpRow
        name="Alex Sample"
        choices={[{ id: "drop", label: "Let it go", onSelect: drop, disabled: true }]}
      />,
    );
    const button = screen.getByRole("button", { name: "Let it go: Alex Sample" });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(drop).not.toHaveBeenCalled();
  });

  it("wraps on a narrow screen and breaks a long name rather than widening the row", () => {
    render(<RecordFollowUpRow name={LONG} company={LONG} detail={LONG} choices={choices()} />);

    const line = row().firstElementChild!;
    expect(line).toHaveClass("flex-row", "flex-wrap", "min-w-0");
    const [words, buttons] = line.children;
    // The words take the room and can shrink; the buttons wrap among themselves.
    expect(words).toHaveClass("min-w-0", "flex-1", "basis-60");
    expect(buttons).toHaveClass("flex-wrap", "min-w-0");
    for (const text of words!.children) expect(text).toHaveClass(WRAP);
    expect(row()).toHaveClass("min-w-0");
  });

  it("is a list item with no rule, or the name alone, when asked", () => {
    const { rerender } = render(
      <ul>
        <RecordFollowUpRow as="li" border="none" name="Alex Sample" choices={choices()} id="fictional-row" />
      </ul>,
    );
    expect(screen.getByRole("listitem")).toBe(row());
    expect(row()).toHaveAttribute("id", "fictional-row");
    expect(row()).not.toHaveClass("border-t");
    expect(row()).not.toHaveClass("pt-3");

    rerender(<RecordFollowUpRow name="Alex Sample" choices={[]} />);
    expect(row()).toHaveTextContent(/^Alex Sample$/);
    expect(within(row()).queryByRole("button")).toBeNull();
  });

  it("names each choice in the host's words", () => {
    render(
      <RecordFollowUpRow
        name="Alex Sample"
        choices={choices()}
        labels={{ choiceName: (label, name) => `${label} (${name})` }}
      />,
    );
    expect(screen.getByRole("button", { name: "Bump once more (Alex Sample)" })).toBeInTheDocument();
  });
});
