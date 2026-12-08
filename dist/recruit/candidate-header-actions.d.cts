import * as react from 'react';
import { HTMLAttributes, ReactNode, ButtonHTMLAttributes, ElementType } from 'react';

/**
 * How a card header's icon controls are drawn. `quiet`: borderless glyphs
 * with room between them. `outlined`: the same square at the same size, on
 * the page's surface with a border in the rule colour (the kit's
 * `outline-subtle`), for a view whose every button wears that one border.
 */
type CandidateHeaderActionsAppearance = "quiet" | "outlined";
/** The appearance a control inside CandidateHeaderActions draws in: its own `appearance`, else the cluster's. */
declare function useCandidateHeaderActionsAppearance(own?: CandidateHeaderActionsAppearance): CandidateHeaderActionsAppearance;
interface CandidateHeaderActionsProps extends HTMLAttributes<HTMLElement> {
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
declare function CandidateHeaderActions({ children, appearance, ...props }: CandidateHeaderActionsProps): react.JSX.Element;
interface CandidateIconActionProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "title"> {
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
declare function CandidateIconAction({ icon, title, onClick, appearance, ...props }: CandidateIconActionProps): react.JSX.Element;

export { CandidateHeaderActions, type CandidateHeaderActionsAppearance, type CandidateHeaderActionsProps, CandidateIconAction, type CandidateIconActionProps, useCandidateHeaderActionsAppearance };
