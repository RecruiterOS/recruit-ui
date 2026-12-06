import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Globe, Mail, Phone } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { LeadContactChannels, LeadHeader, type LeadContactChannel } from "./lead-header";

// Fictional companies, people and addresses only.

const CHANNELS: LeadContactChannel[] = [
  {
    kind: "profile",
    label: "Profile",
    value: "example.com/in/alex-sample",
    href: "https://example.com/in/alex-sample",
    copyText: "https://example.com/in/alex-sample",
    icon: Globe,
  },
  { kind: "email", label: "Email", value: "alex@example.com", href: "mailto:alex@example.com", copyText: "alex@example.com", icon: Mail },
  { kind: "phone", label: "Phone", value: "555 0100", copyText: "5550100", icon: Phone },
];

const TOUCH = ["pointer-coarse:min-h-[max(44px,2.75rem)]", "pointer-coarse:min-w-[max(44px,2.75rem)]"];

describe("lead header", () => {
  it("heads the view with the company, its open role, a link to the job post and where it came from", () => {
    const { container } = render(
      <LeadHeader
        company="Example Co"
        jobTitle="Senior Platform Engineer"
        jobPostUrl="https://example.com/jobs/platform"
        source="Found on a job board, 3 days ago"
        status={<span>Contacted</span>}
      />,
    );

    const header = container.firstElementChild!;
    expect(header.tagName).toBe("HEADER");
    expect(header).toHaveAttribute("data-slot", "lead-header");
    expect(screen.getByRole("heading", { level: 2, name: "Example Co" })).toBeInTheDocument();
    expect(screen.getByText("Senior Platform Engineer")).toBeInTheDocument();
    expect(screen.getByText("Contacted")).toBeInTheDocument();
    expect(screen.getByText("Found on a job board, 3 days ago")).toBeInTheDocument();

    const post = screen.getByRole("link", { name: "Job post" });
    expect(post).toHaveAttribute("href", "https://example.com/jobs/platform");
    expect(post).toHaveAttribute("target", "_blank");
    expect(post).toHaveAttribute("rel", "noopener noreferrer");
    expect(post.className).toContain(TOUCH[0]);
  });

  it("takes the page's heading level and the host's words", () => {
    render(
      <LeadHeader
        company="Example Co"
        jobPostUrl="https://example.com/jobs/platform"
        titleLevel={3}
        contact={{ name: "Alex Sample" }}
        labels={{ jobPost: "Open the advert", contact: "Who is hiring" }}
      />,
    );

    expect(screen.getByRole("heading", { level: 3, name: "Example Co" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the advert" })).toBeInTheDocument();
    expect(screen.getByText("Who is hiring")).toBeInTheDocument();
  });

  it("marks a lead nobody may contact", () => {
    const { container } = render(<LeadHeader company="Example Co" restriction="Do not contact" />);

    expect(container.firstElementChild).toHaveAttribute("data-restricted", "true");
    expect(screen.getByText("Do not contact").closest("[data-slot='badge']")).toHaveAttribute("data-variant", "destructive");
  });

  it("shows the hiring contact with the ways to reach them, and the host's actions", () => {
    const { container } = render(
      <LeadHeader
        company="Example Co"
        contact={{ name: "Alex Sample", title: "Head of Talent", avatar: <span>AS</span> }}
        channels={CHANNELS}
        actions={<button type="button">Move to client</button>}
      />,
    );

    const contact = container.querySelector<HTMLElement>("[data-slot='lead-header-contact']")!;
    expect(within(contact).getByText("Hiring contact")).toBeInTheDocument();
    expect(within(contact).getByText("Alex Sample")).toBeInTheDocument();
    expect(within(contact).getByText("Head of Talent")).toBeInTheDocument();
    expect(within(contact).getByRole("list", { name: "Contact" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Move to client" })).toBeInTheDocument();
  });
});

describe("lead contact channels", () => {
  it("lists each channel, its address a link that opens it, named with the channel", () => {
    render(<LeadContactChannels channels={CHANNELS} />);

    const rows = screen.getAllByRole("listitem");
    expect(rows.map((row) => row.getAttribute("data-channel"))).toEqual(["profile", "email", "phone"]);

    const profile = screen.getByRole("link", { name: "Profile: example.com/in/alex-sample" });
    expect(profile).toHaveAttribute("href", "https://example.com/in/alex-sample");
    expect(profile).toHaveAttribute("target", "_blank");

    const email = screen.getByRole("link", { name: "Email: alex@example.com" });
    expect(email).toHaveAttribute("href", "mailto:alex@example.com");
    expect(email).not.toHaveAttribute("target");

    // A channel without a link is text.
    expect(within(rows[2]!).queryByRole("link")).toBeNull();
    expect(rows[2]).toHaveTextContent("Phone: 555 0100");
  });

  it("copies a channel's text and says so to a screen reader", async () => {
    const user = userEvent.setup();
    render(<LeadContactChannels channels={CHANNELS} />);

    const copy = screen.getByRole("button", { name: "Copy Phone" });
    expect(copy).toHaveAttribute("title", "Copy Phone");
    for (const name of TOUCH) expect(copy.className).toContain(name);
    await user.click(copy);

    expect(await navigator.clipboard.readText()).toBe("5550100");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Copied Phone"));
  });

  it("offers Copy only where the host gives the text, and keeps its clicks from a clickable card", async () => {
    const user = userEvent.setup();
    const onCardClick = vi.fn();
    render(
      <div onClick={onCardClick}>
        <LeadContactChannels
          channels={[{ kind: "email", label: "Email", value: "alex@example.com", href: "mailto:alex@example.com", icon: Mail }]}
          labels={{ group: "Reach Alex Sample" }}
        />
      </div>,
    );

    expect(screen.getByRole("list", { name: "Reach Alex Sample" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Copy/ })).toBeNull();
    const link = screen.getByRole("link", { name: "Email: alex@example.com" });
    link.addEventListener("click", (event) => event.preventDefault());
    await user.click(link);
    expect(onCardClick).not.toHaveBeenCalled();
  });

  it("renders nothing with no channels", () => {
    const { container } = render(<LeadContactChannels channels={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
