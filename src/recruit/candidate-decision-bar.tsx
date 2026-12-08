"use client";

import {
  DecisionActions,
  type DecisionActionOption,
} from "@epicbagel/saas-kit/primitives/decision-actions";
import type { ReactNode } from "react";

export type CandidateDecisionOption<TValue extends string = string> =
  DecisionActionOption<TValue>;

export interface CandidateDecisionBarProps<TValue extends string = string> {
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
export function CandidateDecisionBar<TValue extends string>({
  options,
  value,
  onChange,
  disabled = false,
  ariaLabel = "Candidate decision",
  trailing,
  layout = "fill",
  appearance = "default",
}: CandidateDecisionBarProps<TValue>) {
  return (
    <DecisionActions
      options={options}
      value={value}
      onChange={onChange}
      disabled={disabled}
      ariaLabel={ariaLabel}
      trailing={trailing}
      layout={layout}
      appearance={appearance}
    />
  );
}
