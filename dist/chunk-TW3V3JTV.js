import {
  COARSE_POINTER_TOUCH_TARGET
} from "./chunk-YKEE5RQG.js";

// src/recruit/sourcing-blocker-card.tsx
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { Eyebrow } from "@epicbagel/saas-kit/primitives/eyebrow";
import { Grid } from "@epicbagel/saas-kit/primitives/grid";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Check } from "lucide-react";
import { useId, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var sourcingBlockerLabels = Object.freeze({
  requirement: "Your must-have",
  options: "Your answer",
  undo: "Undo"
});
var SOURCING_BLOCKER_MAX_ALTERNATIVES = 3;
var HELD = "aria-disabled:pointer-events-none aria-disabled:opacity-50";
var OPTION = `h-auto min-h-11 whitespace-normal py-2 ${HELD} ${COARSE_POINTER_TOUCH_TARGET}`;
function shown(node) {
  return node != null && node !== false && node !== "";
}
function useHeldWhile() {
  const [pending, setPending] = useState(false);
  const run = (action) => {
    if (pending) return;
    let result;
    try {
      result = action();
    } catch {
      return;
    }
    if (result == null || typeof result.then !== "function") return;
    setPending(true);
    Promise.resolve(result).then(
      () => setPending(false),
      () => setPending(false)
    );
  };
  return { pending, run };
}
function SourcingBlockerCard({
  headline,
  requirement,
  reason,
  recommended,
  alternatives = [],
  onPick,
  held = false,
  resolution,
  headingLevel = 3,
  labels,
  ...props
}) {
  const text = { ...sourcingBlockerLabels, ...labels };
  const headingId = useId();
  const { pending, run } = useHeldWhile();
  const waiting = held || pending;
  if (resolution) {
    const undo = resolution.onUndo;
    return /* @__PURE__ */ jsx(Card, { "data-slot": "sourcing-blocker-card", "data-resolved": "", surface: "muted", padding: "sm", width: "full", ...props, children: /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "sm", align: "center", justify: "between", children: [
      /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "sm", align: "center", minWidth: "zero", children: [
        /* @__PURE__ */ jsx(Icon, { icon: Check, size: "sm", tone: "primary" }),
        /* @__PURE__ */ jsx(Text, { as: "span", size: "sm", weight: "medium", children: resolution.label })
      ] }),
      undo ? /* @__PURE__ */ jsx(
        Button,
        {
          type: "button",
          variant: "link",
          size: "sm",
          shrink: false,
          "aria-disabled": waiting || void 0,
          className: `${HELD} ${COARSE_POINTER_TOUCH_TARGET}`,
          onClick: () => {
            if (!waiting) run(undo);
          },
          children: text.undo
        }
      ) : null
    ] }) });
  }
  const options = [recommended, ...alternatives.slice(0, SOURCING_BLOCKER_MAX_ALTERNATIVES)];
  return /* @__PURE__ */ jsx(
    Card,
    {
      role: "region",
      "data-slot": "sourcing-blocker-card",
      "data-answered": onPick ? void 0 : "",
      "aria-labelledby": headingId,
      padding: "lg",
      radius: "xl",
      width: "full",
      ...props,
      children: /* @__PURE__ */ jsxs(Stack, { gap: "lg", children: [
        /* @__PURE__ */ jsx(Heading, { id: headingId, level: headingLevel, spacing: "none", children: headline }),
        /* @__PURE__ */ jsx(Card, { "data-slot": "sourcing-blocker-requirement", surface: "muted", padding: "sm", width: "full", children: /* @__PURE__ */ jsxs(Stack, { gap: "xs", children: [
          /* @__PURE__ */ jsx(Eyebrow, { size: "sm", children: text.requirement }),
          /* @__PURE__ */ jsx(Text, { as: "blockquote", weight: "medium", children: requirement })
        ] }) }),
        shown(reason) ? /* @__PURE__ */ jsx(Text, { size: "sm", tone: "muted", children: reason }) : null,
        onPick ? (
          // Side by side where there is room, one under another on a phone.
          /* @__PURE__ */ jsx(
            Grid,
            {
              role: "group",
              "aria-label": text.options,
              "data-slot": "sourcing-blocker-options",
              columns: options.length,
              gap: "sm",
              responsive: true,
              children: options.map((option, index) => /* @__PURE__ */ jsx(
                Button,
                {
                  type: "button",
                  variant: index === 0 ? "default" : "outline",
                  size: "sm",
                  width: "full",
                  "data-option": option.id,
                  "data-recommended": index === 0 ? "" : void 0,
                  "aria-disabled": waiting || void 0,
                  className: OPTION,
                  onClick: () => {
                    if (!waiting) run(() => onPick(option));
                  },
                  children: option.label
                },
                option.id
              ))
            }
          )
        ) : null
      ] })
    }
  );
}

export {
  sourcingBlockerLabels,
  SOURCING_BLOCKER_MAX_ALTERNATIVES,
  SourcingBlockerCard
};
