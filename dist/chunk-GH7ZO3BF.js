import {
  COARSE_POINTER_TOUCH_TARGET
} from "./chunk-YKEE5RQG.js";

// src/recruit/sourcing-blocker-card.tsx
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { Grid } from "@epicbagel/saas-kit/primitives/grid";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { useId, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var sourcingBlockerLabels = Object.freeze({
  headline: "I\u2019ve hit a wall, so I\u2019ve stopped until you pick a way through.",
  judged: (count) => `${count} strong ${count === 1 ? "person" : "people"}`,
  confirmed: (count) => `${count} I can send you`,
  lead: "Every one falls on the same line:",
  pick: (agentName) => `${agentName}\u2019s pick`,
  options: "Ways through"
});
var SOURCING_BLOCKER_MAX_ALTERNATIVES = 3;
var OPTION = `h-auto whitespace-normal py-2 aria-disabled:pointer-events-none aria-disabled:opacity-50 ${COARSE_POINTER_TOUCH_TARGET}`;
function shown(node) {
  return node != null && node !== false && node !== "";
}
function SourcingBlockerCard({
  agentName,
  judged,
  confirmed,
  requirement,
  reason,
  recommended,
  alternatives = [],
  onPick,
  held = false,
  headingLevel = 3,
  labels,
  ...props
}) {
  const text = { ...sourcingBlockerLabels, ...labels };
  const headingId = useId();
  const [picking, setPicking] = useState(false);
  const others = alternatives.slice(0, SOURCING_BLOCKER_MAX_ALTERNATIVES);
  const waiting = held || picking;
  const pick = (option) => {
    if (!onPick || waiting) return;
    let result;
    try {
      result = onPick(option);
    } catch {
      return;
    }
    if (result == null || typeof result.then !== "function") return;
    setPicking(true);
    Promise.resolve(result).then(
      () => setPicking(false),
      () => setPicking(false)
    );
  };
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
        /* @__PURE__ */ jsx(Heading, { id: headingId, level: headingLevel, spacing: "none", children: text.headline }),
        /* @__PURE__ */ jsxs(Stack, { gap: "sm", children: [
          /* @__PURE__ */ jsxs(Text, { "data-slot": "sourcing-blocker-counts", children: [
            /* @__PURE__ */ jsxs(Text, { as: "span", variant: "inherit", weight: "semibold", children: [
              text.judged(judged),
              ", ",
              text.confirmed(confirmed),
              "."
            ] }),
            " ",
            text.lead
          ] }),
          /* @__PURE__ */ jsx(Card, { "data-slot": "sourcing-blocker-requirement", borderStyle: "dashed", padding: "sm", width: "full", children: /* @__PURE__ */ jsxs(Text, { as: "blockquote", weight: "semibold", children: [
            "\u201C",
            requirement,
            "\u201D"
          ] }) }),
          shown(reason) ? /* @__PURE__ */ jsx(Text, { tone: "muted", children: reason }) : null
        ] }),
        onPick ? /* @__PURE__ */ jsxs(Stack, { role: "group", "aria-label": text.options, gap: "sm", "data-slot": "sourcing-blocker-options", children: [
          /* @__PURE__ */ jsxs(
            Button,
            {
              type: "button",
              variant: "default",
              width: "full",
              align: "start",
              textAlign: "start",
              "data-option": recommended.id,
              "data-recommended": "",
              "aria-disabled": waiting || void 0,
              className: `min-h-12 ${OPTION}`,
              onClick: () => pick(recommended),
              children: [
                /* @__PURE__ */ jsx(Text, { as: "span", variant: "inherit", weight: "medium", grow: true, minWidth: "zero", children: recommended.label }),
                /* @__PURE__ */ jsx(Badge, { as: "span", variant: "secondary", size: "compact", shrink: false, children: text.pick(agentName) })
              ]
            }
          ),
          others.length > 0 ? (
            // Side by side where there is room, one under another on a phone.
            /* @__PURE__ */ jsx(Grid, { columns: others.length, gap: "sm", responsive: true, children: others.map((option) => /* @__PURE__ */ jsx(
              Button,
              {
                type: "button",
                variant: "outline",
                size: "sm",
                width: "full",
                "data-option": option.id,
                "aria-disabled": waiting || void 0,
                className: `min-h-11 ${OPTION}`,
                onClick: () => pick(option),
                children: option.label
              },
              option.id
            )) })
          ) : null
        ] }) : null
      ] })
    }
  );
}

export {
  sourcingBlockerLabels,
  SOURCING_BLOCKER_MAX_ALTERNATIVES,
  SourcingBlockerCard
};
