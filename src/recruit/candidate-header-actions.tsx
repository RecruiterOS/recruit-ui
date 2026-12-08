"use client";

import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { createContext, useContext, type ButtonHTMLAttributes, type ElementType, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";

/**
 * How a card header's icon controls are drawn. `quiet`: borderless glyphs
 * with room between them. `outlined`: the same square at the same size, on
 * the page's surface with a border in the rule colour (the kit's
 * `outline-subtle`), for a view whose every button wears that one border.
 */
export type CandidateHeaderActionsAppearance = "quiet" | "outlined";

const HeaderActionsAppearance = createContext<CandidateHeaderActionsAppearance>("quiet");

/** The appearance a control inside CandidateHeaderActions draws in: its own `appearance`, else the cluster's. */
export function useCandidateHeaderActionsAppearance(own?: CandidateHeaderActionsAppearance): CandidateHeaderActionsAppearance {
  const inherited = useContext(HeaderActionsAppearance);
  return own ?? inherited;
}

export interface CandidateHeaderActionsProps extends HTMLAttributes<HTMLElement> {
  /** The controls, in order: usually icon actions and link buttons. */
  children: ReactNode;
  /**
   * How the controls inside are drawn, CandidateIconAction and the icon form
   * of CandidateProfileLinkButton alike. `quiet` (default) or `outlined`,
   * which also sets them 8px apart and no longer flush past the card's edge.
   */
  appearance?: CandidateHeaderActionsAppearance;
}

/**
 * The cluster of quiet controls in a candidate card's header: favourite,
 * email, note, profile links. Pass it as `CandidateReviewCard`'s
 * `headerActions`.
 *
 * It wraps when the header is narrow and sits flush with the card's edge.
 * The root is marked `data-slot="candidate-header-actions"`.
 */
export function CandidateHeaderActions({ children, appearance = "quiet", ...props }: CandidateHeaderActionsProps) {
  const outlined = appearance === "outlined";
  return (
    <HeaderActionsAppearance.Provider value={appearance}>
      <Stack
        data-slot="candidate-header-actions"
        data-appearance={appearance}
        direction="horizontal"
        gap={outlined ? "sm" : "lg"}
        align="center"
        justify="end"
        wrap
        shrink={false}
        // A bordered square ends at the card's inset; a borderless glyph reaches 4px past it so its mark does.
        marginEnd={outlined ? "none" : "negative-xs"}
        {...props}
      >
        {children}
      </Stack>
    </HeaderActionsAppearance.Provider>
  );
}

export interface CandidateIconActionProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "title"> {
  /** The glyph, as a component such as a lucide icon. */
  icon: ElementType;
  /** The tooltip and accessible name, such as "Email Mei Tanaka". */
  title: string;
  /** Overrides the surrounding CandidateHeaderActions' `appearance`. */
  appearance?: CandidateHeaderActionsAppearance;
}

/**
 * A quiet icon-only button for a candidate card's header, such as email or
 * leave a note.
 *
 * The click never reaches a surrounding card. The root is the kit Button and
 * keeps the kit's own `data-slot="button"`, which theme stylesheets select on.
 */
export function CandidateIconAction({ icon, title, onClick, appearance, ...props }: CandidateIconActionProps) {
  const outlined = useCandidateHeaderActionsAppearance(appearance) === "outlined";
  return (
    <Button
      size="icon-sm"
      variant={outlined ? "outline-subtle" : "quiet"}
      title={title}
      {...props}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onClick?.(event);
      }}
    >
      <Icon icon={icon} size="md" />
    </Button>
  );
}
