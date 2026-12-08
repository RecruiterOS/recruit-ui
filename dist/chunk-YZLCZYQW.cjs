"use strict";Object.defineProperty(exports, "__esModule", {value: true});// src/recruit/memory-card.tsx
var _badge = require('@epicbagel/saas-kit/primitives/badge');
var _card = require('@epicbagel/saas-kit/primitives/card');
var _resourcecard = require('@epicbagel/saas-kit/primitives/resource-card');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _jsxruntime = require('react/jsx-runtime');
function MemoryCard({ text, source, badges = [], link, actions, ...props }) {
  const marked = badges.length > 0 || link != null && link !== false;
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _card.Card, { "data-slot": "memory-card", width: "full", ...props, children: [
    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "xs", padding: "compact", children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "small", children: text }),
      source != null && source !== false ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "micro", tone: "muted", children: source }) : null,
      marked ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "memory-card-badges", direction: "horizontal", gap: "xs", align: "center", wrap: true, children: [
        badges.map((badge, index) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _badge.Badge, { variant: "neutral", size: "micro", children: badge }, index)),
        link
      ] }) : null
    ] }),
    actions != null && actions !== false ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _resourcecard.ResourceCardFooter, { children: actions }) : null
  ] });
}



exports.MemoryCard = MemoryCard;
