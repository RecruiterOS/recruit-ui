import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { COVER_BANNER_VARIANTS, coverBannerVariant } from "@epicbagel/saas-kit/primitives/cover-banner";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { CandidateAssessment } from "./candidate-assessment";
import { CandidateCareerHistoryTimeline } from "./candidate-career-history-timeline";
import { CandidateCoverHeader, CandidateCoverImage, candidateCoverSeed } from "./candidate-cover-header";
import {
  CandidateProfile,
  CandidateProfileBody,
  CandidateProfileFooter,
  CandidateProfileHeader,
} from "./candidate-profile";
import {
  candidateGradeDisplay,
  candidateGradeLabel,
  CandidateGradeBadge,
} from "./candidate-grade";
import { CandidateQuote } from "./candidate-quote";

describe("candidate presentation", () => {
  it("keeps cover media optional and at a four-to-one ratio", () => {
    const { rerender } = render(<CandidateCoverImage />);
    expect(document.querySelector('[data-slot="candidate-cover-image"]')).not.toBeInTheDocument();

    rerender(
      <CandidateCoverImage>
        <img alt="Fictional landscape" />
      </CandidateCoverImage>,
    );
    const frame = document.querySelector('[data-slot="candidate-cover-image"]');
    expect(frame).toBeInTheDocument();
    expect(frame?.parentElement).toHaveStyle({ paddingBottom: "25%" });
  });

  it("caps a compact cover's actual frame while keeping the default cover unchanged", () => {
    const cover = <img alt="Fictional landscape" />;
    const { rerender } = render(<CandidateCoverHeader cover={cover} coverSize="compact">Fictional identity</CandidateCoverHeader>);
    const frame = () => document.querySelector('[data-slot="candidate-cover-image"]');
    expect(frame()).toHaveClass("aspect-[4/1]", "max-h-[96px]", "[&_img]:object-cover", "[&_img]:object-center");
    // The compact frame has no Radix padding wrapper left reserving 25% height
    // above the capped image; the frame itself determines the layout height.
    expect(frame()?.parentElement).toHaveAttribute("data-slot", "candidate-cover-header");
    expect(document.querySelector("[data-radix-aspect-ratio-wrapper]")).toBeNull();

    rerender(<CandidateCoverHeader cover={cover}>Fictional identity</CandidateCoverHeader>);
    expect(frame()).not.toHaveClass("max-h-[96px]");
    expect(frame()?.parentElement).toHaveStyle({ paddingBottom: "25%" });
  });

  it("sits a header flush without clipping it unless a cover needs the clip", () => {
    const { rerender } = render(<CandidateProfileHeader name="Mei Example" padding="none" />);
    const header = () => document.querySelector('[data-slot="candidate-profile-header"]');
    expect(header()).not.toHaveClass("overflow-hidden");
    const padded = /(^|\s)p[xytb]?-/;
    expect(header()?.firstElementChild?.className).not.toMatch(padded);

    rerender(<CandidateProfileHeader name="Mei Example" />);
    expect(header()).toHaveClass("overflow-hidden");
    // Under its cover, which a padded header always has.
    expect(header()?.lastElementChild?.className).toMatch(padded);

    rerender(
      <CandidateCoverHeader padding="none" cover={<img alt="Fictional landscape" />}>
        Mei Example
      </CandidateCoverHeader>,
    );
    expect(document.querySelector('[data-slot="candidate-cover-header"]')).toHaveClass("overflow-hidden");
  });

  it("draws the kit's stock banner for a cover the host left out, only where it is asked to", () => {
    const frame = () => document.querySelector('[data-slot="candidate-cover-image"]');
    const banner = () => document.querySelector('[data-slot="cover-banner"]');

    // A bare header keeps to what it is given.
    const { rerender } = render(<CandidateCoverHeader>Mei Example</CandidateCoverHeader>);
    expect(frame()).toBeNull();

    rerender(<CandidateCoverHeader coverFallback="stock" coverSeed="person-7">Mei Example</CandidateCoverHeader>);
    // In the same 4:1 frame a cover of their own would have.
    expect(frame()).toContainElement(banner() as HTMLElement);
    expect(frame()?.parentElement).toHaveStyle({ paddingBottom: "25%" });
    expect(banner()).toHaveAttribute("data-variant", coverBannerVariant("person-7"));
    expect(banner()).toHaveAttribute("aria-hidden", "true");
    // Drawn as a background, which paper leaves out, so it isn't printed. What
    // is hidden is what holds the height: the ratio wrapper round the frame,
    // not the frame alone, which would leave an empty band.
    const stock = () => document.querySelector('[data-slot="candidate-cover-stock"]');
    const header = () => document.querySelector('[data-slot="candidate-cover-header"]');
    expect(stock()).toHaveClass("print:hidden");
    expect(stock()?.parentElement).toBe(header());
    expect(stock()).toContainElement(document.querySelector("[data-radix-aspect-ratio-wrapper]") as HTMLElement);
    expect(header()?.querySelectorAll(":scope > *")).toHaveLength(2);
    expect(header()).toHaveClass("overflow-hidden");

    // Capped, the frame holds its own height, and is hidden the same way.
    rerender(
      <CandidateCoverHeader coverFallback="stock" coverSeed="person-7" coverSize="compact">
        Mei Example
      </CandidateCoverHeader>,
    );
    expect(frame()?.parentElement).toBe(stock());
    expect(stock()).toHaveClass("print:hidden");

    // Their own cover wins, and prints.
    rerender(
      <CandidateCoverHeader coverFallback="stock" cover={<img alt="Fictional landscape" />}>
        Mei Example
      </CandidateCoverHeader>,
    );
    expect(banner()).toBeNull();
    expect(screen.getByAltText("Fictional landscape")).toBeInTheDocument();
    expect(stock()).toBeNull();
    expect(frame()?.closest(".print\\:hidden")).toBeNull();

    // `null` is no cover at all.
    rerender(<CandidateCoverHeader coverFallback="stock" cover={null}>Mei Example</CandidateCoverHeader>);
    expect(frame()).toBeNull();
  });

  it("deals a stock cover by the host's seed, or else by a name that is plain text", () => {
    expect(candidateCoverSeed("person-7", "Mei Example")).toBe("person-7");
    expect(candidateCoverSeed(undefined, "Mei Example")).toBe("Mei Example");
    expect(candidateCoverSeed(undefined, 7)).toBe(7);
    // A seed of `null` is the host's own choice of no seed; an element is never read.
    expect(candidateCoverSeed(null, "Mei Example")).toBeNull();
    expect(candidateCoverSeed(undefined, <span>Mei Example</span>)).toBeNull();

    const banner = () => document.querySelector('[data-slot="cover-banner"]');
    const { rerender } = render(<CandidateProfileHeader name="Mei Example" />);
    expect(banner()).toHaveAttribute("data-variant", coverBannerVariant("Mei Example"));

    rerender(<CandidateProfileHeader name="Mei Example" coverSeed="person-7" />);
    expect(banner()).toHaveAttribute("data-variant", coverBannerVariant("person-7"));

    rerender(<CandidateProfileHeader name={<span>Mei Example</span>} />);
    expect(banner()).toHaveAttribute("data-variant", COVER_BANNER_VARIANTS[0]);

    // A flush header sits inside padding a banner couldn't cross, so it has none.
    rerender(<CandidateProfileHeader name="Mei Example" padding="none" />);
    expect(banner()).toBeNull();
    rerender(<CandidateProfileHeader name="Mei Example" cover={null} />);
    expect(banner()).toBeNull();
    expect(document.querySelector('[data-slot="candidate-cover-image"]')).toBeNull();

    // A header on a wide page caps its cover on request.
    rerender(<CandidateProfileHeader name="Mei Example" coverSize="compact" />);
    expect(document.querySelector('[data-slot="candidate-cover-image"]')).toHaveClass("aspect-[4/1]", "max-h-[96px]");
    expect(banner()).not.toBeNull();
  });

  it("puts actions on the name line, or beside the whole identity on request", () => {
    const link = <a href="https://example.com/mei">Mei's profile</a>;
    const meta = <span>Fictional meta</span>;
    const { rerender } = render(<CandidateProfileHeader name="Mei Example" meta={meta} actions={link} />);
    const nameRow = () => screen.getByRole("heading", { level: 1, name: "Mei Example" }).parentElement;
    expect(nameRow()).toContainElement(screen.getByRole("link", { name: "Mei's profile" }));
    expect(document.querySelector('[data-slot="candidate-profile-header-actions"]')).not.toBeInTheDocument();

    rerender(<CandidateProfileHeader name="Mei Example" meta={meta} actions={link} actionsPlacement="aside" />);
    const actions = document.querySelector('[data-slot="candidate-profile-header-actions"]');
    expect(actions).toContainElement(screen.getByRole("link", { name: "Mei's profile" }));
    // Off the name line, so a tall control can't push the meta down...
    expect(nameRow()).not.toContainElement(screen.getByRole("link", { name: "Mei's profile" }));
    // ...and beside the identity, meta included, rather than under it.
    const identity = actions?.previousElementSibling;
    expect(identity).toContainElement(screen.getByText("Fictional meta"));
    expect(actions?.parentElement).toHaveClass("flex-row", "items-start");
    // A row of its own that keeps its width, so the identity wraps instead.
    expect(actions).toHaveClass("flex-row", "items-center", "shrink-0");
    // On a phone a wide control goes under the identity rather than over the
    // name: the row wraps once the identity can't keep 16rem beside it, and
    // one icon button (3.5rem, with the gap) never asks it to.
    expect(actions?.parentElement).toHaveClass("flex-wrap");
    expect(identity).toHaveClass("flex-1", "min-w-0", "basis-[min(16rem,calc(100%-3.5rem))]");

    // Nothing to place, nothing drawn.
    rerender(<CandidateProfileHeader name="Mei Example" actionsPlacement="aside" />);
    expect(document.querySelector('[data-slot="candidate-profile-header-actions"]')).not.toBeInTheDocument();
  });

  it("puts the name at the heading level asked for, looking the same at every level", () => {
    const props = {
      name: "Mei Example",
      avatar: <span data-testid="avatar">ME</span>,
      status: <span>Fictional status</span>,
      meta: <span>Fictional meta</span>,
      actions: <a href="https://example.com/mei">Mei's profile</a>,
      padding: "none" as const,
    };
    const identity = () => document.querySelector('[data-slot="candidate-profile-header"] > div > div') as HTMLElement;
    const { rerender } = render(<CandidateProfileHeader {...props} />);
    // The default is the kit's own header, whose name is the page's h1.
    expect(screen.getByRole("heading", { level: 1, name: /Mei Example/ })).toBeInTheDocument();
    const kitTree = identity().cloneNode(true) as HTMLElement;

    rerender(<CandidateProfileHeader {...props} titleLevel={2} />);
    // In a dialog over a page, an h2: never a second h1.
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
    const heading = screen.getByRole("heading", { level: 2, name: /Mei Example/ });
    expect(heading).toContainElement(screen.getByText("Fictional status"));
    expect(heading.parentElement).toContainElement(screen.getByRole("link", { name: "Mei's profile" }));
    expect(identity()).toContainElement(screen.getByTestId("avatar"));
    expect(identity()).toContainElement(screen.getByText("Fictional meta"));

    // The same rows, gaps and type as the kit's header, node for node: only
    // the heading's tag differs, and a few flex defaults (a row, start
    // justification) that change nothing.
    const flexDefaults = new Set(["flex-row", "justify-start", "items-stretch"]);
    const compare = (kit: Element, ours: Element) => {
      const kitClasses = new Set(kit.classList);
      const ourClasses = new Set(ours.classList);
      for (const name of kitClasses) expect(ourClasses, `${name} on <${ours.tagName}>`).toContain(name);
      for (const name of ourClasses) {
        if (!kitClasses.has(name)) expect(flexDefaults, `${name} on <${ours.tagName}>`).toContain(name);
      }
      expect(ours.children).toHaveLength(kit.children.length);
      Array.from(kit.children).forEach((child, index) => compare(child, ours.children[index]!));
    };
    compare(kitTree, identity());
    expect(heading.tagName).toBe("H2");

    rerender(<CandidateProfileHeader {...props} titleLevel={4} />);
    expect(screen.getByRole("heading", { level: 4, name: /Mei Example/ })).toBeInTheDocument();
  });

  it("prints flat and centres a compact credit footer only when asked", () => {
    const profile = (props: { flat?: boolean; footer: ReactNode }) => (
      <CandidateProfile
        header={<CandidateProfileHeader name="Mei Example" />}
        footer={props.footer}
        printMode={props.flat ? "flat" : undefined}
      >
        <CandidateProfileBody>Fictional body</CandidateProfileBody>
      </CandidateProfile>
    );
    const root = () => document.querySelector('[data-slot="candidate-profile"]');
    const footer = () => document.querySelector('[data-slot="candidate-profile-footer"]');

    const { rerender } = render(profile({ footer: <CandidateProfileFooter>Fictional actions</CandidateProfileFooter> }));
    expect(root()?.className).not.toMatch(/print:/);
    expect(footer()).toHaveClass("px-6.5", "py-6.5", "flex", "gap-2");
    expect(footer()?.className).not.toMatch(/justify-|print:/);

    rerender(
      profile({
        flat: true,
        footer: (
          <CandidateProfileFooter justify="center" padding="compact" printVisibility="hidden">
            Shared via a fictional agency
          </CandidateProfileFooter>
        ),
      }),
    );
    expect(root()).toHaveClass("print:border-0");
    expect(footer()?.tagName).toBe("FOOTER");
    expect(footer()).toHaveClass("justify-center", "px-5.5", "py-4.5", "print:hidden");
    expect(footer()).not.toHaveClass("px-6.5");
  });

  it("renders quiet quotes without nested card treatment", () => {
    render(
      <CandidateQuote attribution="Fictional note" lineClamp={2}>
        Example excerpt
      </CandidateQuote>,
    );
    const quote = document.querySelector('[data-slot="candidate-quote"]');
    expect(quote).not.toHaveClass("border", "bg-card");
    expect(screen.getByText(/Example excerpt/)).toHaveClass("italic", "line-clamp-2");
    expect(screen.getByText(/Fictional note/)).toHaveTextContent("— Fictional note");
  });

  it("shows recent companies in detail and accepts host-formatted dates", async () => {
    const user = userEvent.setup();
    render(
      <CandidateCareerHistoryTimeline
        items={[
          {
            title: "Lead Example Role",
            company: "Fictional North",
            dateRange: "Host-formatted recent date",
            description: "First point • Second point • Third point • Fourth point",
          },
          {
            title: "Example Role",
            company: "Fictional South",
            startDate: "2021-02",
            endDate: "2023-04",
          },
          {
            title: "Earlier Example Role",
            company: "Fictional West",
            startDate: 2019,
            endDate: 2021,
          },
        ]}
      />,
    );

    expect(
      screen.getByText((_, element) =>
        element?.textContent === "Fictional North · Host-formatted recent date",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Earlier")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show more" }));
    expect(screen.getByRole("button", { name: "Show less" })).toBeInTheDocument();
  });

  it("puts each role's title at the heading level asked for, looking the same", () => {
    const items = [
      { title: "Lead Example Role", company: "Fictional North" },
      { title: "Example Role", company: "Fictional South" },
      { title: "Earlier Example Role", company: "Fictional West" },
    ];
    const { rerender } = render(<CandidateCareerHistoryTimeline items={items} />);
    // An h5 unless told otherwise, as it has always been.
    const look = screen.getByRole("heading", { level: 5, name: "Lead Example Role" }).className;
    expect(screen.getAllByRole("heading", { level: 5 })).toHaveLength(3);

    // Under an h2 that heads the history, an h3: the outline skips no level.
    rerender(<CandidateCareerHistoryTimeline items={items} titleLevel={3} />);
    expect(screen.queryByRole("heading", { level: 5 })).toBeNull();
    for (const name of ["Lead Example Role", "Example Role", "Earlier Example Role"]) {
      expect(screen.getByRole("heading", { level: 3, name }).className).toBe(look);
    }
  });

  it("sets a role's description in a tone that can be read, bulleted or not", () => {
    render(
      <CandidateCareerHistoryTimeline
        items={[
          { title: "Lead Example Role", company: "Fictional North", description: "One fictional paragraph." },
          { title: "Example Role", company: "Fictional South", description: "First point\nSecond point" },
          { title: "Third Example Role", company: "Fictional East", description: <em>Host-drawn fictional description</em> },
        ]}
        detailedCompanyGroups={3}
      />,
    );

    // A paragraph, a host's own node and a bulleted list share one tone: the
    // fainter one fell under the contrast body text needs.
    const paragraph = screen.getByText("One fictional paragraph.");
    const drawn = screen.getByText("Host-drawn fictional description").parentElement!;
    const list = screen.getByText("First point").closest("ul")!;
    for (const element of [paragraph, drawn, list]) {
      expect(element).toHaveClass("text-muted-foreground");
      expect(element.className).not.toContain("text-muted-foreground/");
    }
  });

  it("draws evidence, caveats and signals from items in the package's own lists", () => {
    render(
      <CandidateAssessment
        facts={[{ label: "Company", value: "Fernhill Example Co" }]}
        summary="Fictional summary of why this person fits."
        evidenceItems={["Led a fictional platform migration", "Hired an example team of six"]}
        caveatItems={["Confirm the example notice period"]}
        signalItems={[
          { text: "Fictional promotion last spring", sentiment: "positive" },
          { text: "Example tenure under a year", sentiment: "warning" },
        ]}
        labels={{ summary: "Why they fit", caveats: "Open questions" }}
      />,
    );

    const assessment = document.querySelector('[data-slot="candidate-assessment"]') as HTMLElement;
    expect(assessment).toHaveClass("px-6.5", "py-6.5");
    expect([...assessment.querySelectorAll("h3")].map((heading) => heading.textContent)).toEqual([
      "Why they fit",
      "Evidence",
      "Open questions",
      "Signals",
    ]);

    const evidence = assessment.querySelector('[data-slot="candidate-assessment-evidence"]') as HTMLElement;
    expect(evidence.tagName).toBe("UL");
    const points = within(evidence).getAllByRole("listitem");
    expect(points.map((point) => point.textContent)).toEqual([
      "Led a fictional platform migration",
      "Hired an example team of six",
    ]);
    // Each point carries a decorative check mark.
    for (const point of points) expect(point.querySelector("svg")).toHaveAttribute("aria-hidden", "true");

    const caveats = assessment.querySelector('[data-slot="candidate-assessment-caveats"]') as HTMLElement;
    expect(caveats).toHaveClass("list-disc");
    expect(within(caveats).getByRole("listitem")).toHaveTextContent("Confirm the example notice period");

    const signals = assessment.querySelector('[data-slot="candidate-summary-bullets"]') as HTMLElement;
    expect(within(signals).getAllByRole("listitem").map((line) => line.textContent)).toEqual([
      "Positive: Fictional promotion last spring",
      "Caution: Example tenure under a year",
    ]);
    for (const line of within(signals).getAllByRole("listitem")) {
      // Assessment signals use the same body scale and inherit the section's muted tone.
      expect(line).toHaveClass("text-sm");
      expect(line).not.toHaveClass("text-xs");
      expect(line).not.toHaveClass("text-foreground/80");
      expect(line.firstElementChild).toHaveAttribute("aria-hidden", "true");
      expect(line.querySelector('[data-slot="candidate-summary-bullet-sentiment"]')).toHaveClass("sr-only");
    }
  });

  it("prefers a slot over items, leaves out empty sections and sits flush on request", () => {
    render(
      <CandidateAssessment
        padding="none"
        evidence={<p>Fictional evidence written by the host</p>}
        evidenceItems={["Never shown"]}
        caveatItems={[]}
        signalItems={[]}
      />,
    );

    const assessment = document.querySelector('[data-slot="candidate-assessment"]') as HTMLElement;
    expect(assessment.className).not.toMatch(/(^|\s)p[xy]?-/);
    expect(screen.getByText("Fictional evidence written by the host")).toBeInTheDocument();
    expect(screen.queryByText("Never shown")).not.toBeInTheDocument();
    expect(assessment.querySelector('[data-slot="candidate-assessment-evidence"]')).toBeNull();
    expect(screen.queryByText("Caveats")).not.toBeInTheDocument();
    expect(screen.queryByText("Signals")).not.toBeInTheDocument();
    expect(assessment.querySelector('[data-slot="candidate-summary-bullets"]')).toBeNull();
  });

  it("keeps grade assignment separate from A-D presentation", () => {
    const hostLabels = {
      A: "Host-defined primary label",
      D: "Host-defined alternate label",
    };

    expect(candidateGradeLabel("A", hostLabels)).toBe("Host-defined primary label");
    expect(candidateGradeDisplay("D", hostLabels)).toBe("D — Host-defined alternate label");
    expect(candidateGradeDisplay("B", hostLabels)).toBe("B");
    expect(candidateGradeDisplay("private-state", hostLabels)).toBe("—");
    render(
      <CandidateGradeBadge
        grade="B"
        label="Host-defined badge label"
        tone="info"
      />,
    );
    expect(screen.getByText("Host-defined badge label")).toBeInTheDocument();
    const badge = document.querySelector('[data-grade="B"]');
    expect(badge).toHaveAttribute("data-variant", "info");
    // The kit's own slot stays on the root, so theme styles still apply.
    expect(badge).toHaveAttribute("data-slot", "badge");
  });
});
