import {
  RecordNextStep
} from "./chunk-D3JUBHWZ.js";
import {
  shouldActivateCandidateCard
} from "./chunk-NBZS6VTO.js";

// src/recruit/lead-card.tsx
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { InteractiveCard } from "@epicbagel/saas-kit/primitives/interactive-card";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Ban } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
function shown(node) {
  return node != null && node !== false && node !== "";
}
function LeadCard({
  company,
  jobTitle,
  logo,
  contact,
  contactTitle,
  nextStep,
  lastActivity,
  lastActivityAt,
  counts = [],
  badges,
  restriction,
  onSelect,
  nextStepLabels,
  ...props
}) {
  const hasContact = shown(contact) || shown(contactTitle);
  const hasFoot = shown(lastActivity) || shown(lastActivityAt) || counts.length > 0;
  const restricted = shown(restriction);
  return /* @__PURE__ */ jsx(
    InteractiveCard,
    {
      radius: "lg",
      textSize: "sm",
      padding: "compact",
      display: "block",
      onClick: (event) => {
        if (shouldActivateCandidateCard(event)) onSelect();
      },
      "data-slot": "lead-card",
      "data-urgency": nextStep?.urgency ?? "none",
      "data-restricted": restricted || void 0,
      ...props,
      children: /* @__PURE__ */ jsxs(Stack, { as: "span", gap: "sm", minWidth: "zero", textAlign: "start", children: [
        /* @__PURE__ */ jsxs(Stack, { as: "span", direction: "horizontal", gap: "sm", align: "start", minWidth: "zero", children: [
          logo,
          /* @__PURE__ */ jsxs(Stack, { as: "span", gap: "none", grow: true, minWidth: "zero", children: [
            /* @__PURE__ */ jsx(Text, { as: "span", display: "block", weight: "medium", truncate: true, children: company }),
            shown(jobTitle) ? /* @__PURE__ */ jsx(Text, { as: "span", display: "block", size: "xs", tone: "muted", truncate: true, children: jobTitle }) : null
          ] }),
          restricted ? /* @__PURE__ */ jsxs(Badge, { as: "span", variant: "destructive", size: "micro", shrink: true, gap: "xs", children: [
            /* @__PURE__ */ jsx(Icon, { icon: Ban, size: "xs" }),
            restriction
          ] }) : null
        ] }),
        hasContact ? /* @__PURE__ */ jsxs(Text, { as: "span", display: "block", size: "xs", truncate: true, "data-slot": "lead-card-contact", children: [
          contact,
          shown(contact) && shown(contactTitle) ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }) : null,
          shown(contactTitle) ? /* @__PURE__ */ jsx(Text, { as: "span", variant: "inherit", tone: "muted", children: contactTitle }) : null
        ] }) : null,
        shown(badges) ? /* @__PURE__ */ jsx(Stack, { as: "span", direction: "horizontal", gap: "xs", align: "center", wrap: true, children: badges }) : null,
        nextStep ? /* @__PURE__ */ jsx(RecordNextStep, { as: "span", size: "compact", ...nextStep, labels: nextStepLabels }) : null,
        hasFoot ? /* @__PURE__ */ jsxs(Stack, { as: "span", direction: "horizontal", gap: "sm", align: "center", justify: "between", minWidth: "zero", children: [
          /* @__PURE__ */ jsxs(Text, { as: "span", display: "block", size: "xs", tone: "muted", truncate: true, minWidth: "zero", children: [
            lastActivity,
            shown(lastActivity) && shown(lastActivityAt) ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }) : null,
            lastActivityAt
          ] }),
          counts.length > 0 ? /* @__PURE__ */ jsx(Stack, { as: "span", direction: "horizontal", gap: "sm", align: "center", shrink: false, children: counts.map((count) => /* @__PURE__ */ jsxs(
            Stack,
            {
              as: "span",
              direction: "horizontal",
              gap: "xs",
              align: "center",
              tone: "muted",
              textSize: "xs",
              title: count.label,
              "data-slot": "lead-card-count",
              children: [
                count.icon ? /* @__PURE__ */ jsx(Icon, { icon: count.icon, size: "xs" }) : null,
                /* @__PURE__ */ jsx(Text, { as: "span", variant: "inherit", numeric: "tabular", children: count.value }),
                /* @__PURE__ */ jsx("span", { className: "sr-only", children: ` ${count.label}` })
              ]
            },
            count.id
          )) }) : null
        ] }) : null
      ] })
    }
  );
}
var leadBoardLabels = {
  columnEmpty: (stage) => `No leads in ${stage}`,
  columnEmptyDescription: "Move a lead here when it reaches this stage.",
  columnNoMatchesDescription: (stage) => `No lead in ${stage} matches this view.`,
  noMatches: "No leads match this view",
  noMatchesDescription: "Clear the search or filters to see every lead."
};
var leadBoardEmpty = { title: "No leads yet" };

export {
  LeadCard,
  leadBoardLabels,
  leadBoardEmpty
};
