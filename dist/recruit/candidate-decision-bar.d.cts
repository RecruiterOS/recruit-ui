import * as react from 'react';
import { ReactNode } from 'react';
import { DecisionActionOption } from '@epicbagel/saas-kit/primitives/decision-actions';

type CandidateDecisionOption<TValue extends string = string> = DecisionActionOption<TValue>;
interface CandidateDecisionBarProps<TValue extends string = string> {
    options: readonly CandidateDecisionOption<TValue>[];
    value?: TValue;
    onChange: (value: TValue) => void;
    disabled?: boolean;
    ariaLabel?: string;
    trailing?: ReactNode;
    layout?: "inline" | "fill";
    /**
     * `default`: outlined buttons, the chosen one filled. `uniform`: the same
     * buttons at the same size with the quieter border of the rule colour, the
     * chosen one marked by the primary as its border and text, for a view
     * whose every button wears that one border.
     */
    appearance?: "default" | "uniform";
}
/** Decision controls only, so the containing card or dialog owns its surface. */
declare function CandidateDecisionBar<TValue extends string>({ options, value, onChange, disabled, ariaLabel, trailing, layout, appearance, }: CandidateDecisionBarProps<TValue>): react.JSX.Element;

export { CandidateDecisionBar, type CandidateDecisionBarProps, type CandidateDecisionOption };
