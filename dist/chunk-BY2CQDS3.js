// src/recruit/memory-card.tsx
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { ResourceCardFooter } from "@epicbagel/saas-kit/primitives/resource-card";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { jsx, jsxs } from "react/jsx-runtime";
function MemoryCard({ text, source, badges = [], link, actions, ...props }) {
  const marked = badges.length > 0 || link != null && link !== false;
  return /* @__PURE__ */ jsxs(Card, { "data-slot": "memory-card", width: "full", ...props, children: [
    /* @__PURE__ */ jsxs(Stack, { gap: "xs", padding: "compact", children: [
      /* @__PURE__ */ jsx(Text, { variant: "small", children: text }),
      source != null && source !== false ? /* @__PURE__ */ jsx(Text, { variant: "micro", tone: "muted", children: source }) : null,
      marked ? /* @__PURE__ */ jsxs(Stack, { "data-slot": "memory-card-badges", direction: "horizontal", gap: "xs", align: "center", wrap: true, children: [
        badges.map((badge, index) => /* @__PURE__ */ jsx(Badge, { variant: "neutral", size: "micro", children: badge }, index)),
        link
      ] }) : null
    ] }),
    actions != null && actions !== false ? /* @__PURE__ */ jsx(ResourceCardFooter, { children: actions }) : null
  ] });
}

export {
  MemoryCard
};
