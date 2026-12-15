"use strict";Object.defineProperty(exports, "__esModule", {value: true});

var _chunkD5BXTRVNcjs = require('./chunk-D5BXTRVN.cjs');

// src/recruit/sourcing-blocker-card.tsx
var _badge = require('@epicbagel/saas-kit/primitives/badge');
var _button = require('@epicbagel/saas-kit/primitives/button');
var _card = require('@epicbagel/saas-kit/primitives/card');
var _heading = require('@epicbagel/saas-kit/primitives/heading');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
var sourcingBlockerLabels = Object.freeze({
  headline: "I\u2019ve hit a wall, so I\u2019ve stopped until you pick a way through.",
  judged: (count) => `${count} strong ${count === 1 ? "person" : "people"}`,
  confirmed: (count) => `${count} I can send you`,
  lead: "Every one falls on the same line:",
  pick: (agentName) => `${agentName}\u2019s pick`,
  options: "Ways through"
});
var SOURCING_BLOCKER_MAX_ALTERNATIVES = 3;
var HELD_OPTION = "aria-disabled:pointer-events-none aria-disabled:opacity-50";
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
  const headingId = _react.useId.call(void 0, );
  const [picking, setPicking] = _react.useState.call(void 0, false);
  const others = alternatives.slice(0, SOURCING_BLOCKER_MAX_ALTERNATIVES);
  const waiting = held || picking;
  const pick = (option) => {
    if (!onPick || waiting) return;
    let result;
    try {
      result = onPick(option);
    } catch (e) {
      return;
    }
    if (result == null || typeof result.then !== "function") return;
    setPicking(true);
    Promise.resolve(result).then(
      () => setPicking(false),
      () => setPicking(false)
    );
  };
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _card.Card,
    {
      role: "region",
      "data-slot": "sourcing-blocker-card",
      "data-answered": onPick ? void 0 : "",
      "aria-labelledby": headingId,
      padding: "lg",
      radius: "xl",
      width: "full",
      ...props,
      children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "lg", children: [
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { id: headingId, level: headingLevel, appearance: "section", spacing: "none", children: text.headline }),
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "sm", children: [
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { "data-slot": "sourcing-blocker-counts", children: [
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "span", variant: "inherit", weight: "semibold", children: [
              text.judged(judged),
              ", "
            ] }),
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _badge.Badge, { as: "span", variant: "warning", shape: "rounded", weight: "semibold", children: text.confirmed(confirmed) }),
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", weight: "semibold", children: "." }),
            " ",
            text.lead
          ] }),
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _card.Card, { "data-slot": "sourcing-blocker-requirement", borderStyle: "dashed", padding: "sm", width: "full", children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "blockquote", weight: "semibold", children: [
            "\u201C",
            requirement,
            "\u201D"
          ] }) }),
          shown(reason) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { tone: "muted", children: reason }) : null
        ] }),
        onPick ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { role: "group", "aria-label": text.options, gap: "sm", "data-slot": "sourcing-blocker-options", children: [
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
            _button.Button,
            {
              type: "button",
              variant: "default",
              width: "full",
              align: "start",
              textAlign: "start",
              "data-option": recommended.id,
              "data-recommended": "",
              "aria-disabled": waiting || void 0,
              className: HELD_OPTION,
              onClick: () => pick(recommended),
              children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", grow: true, minWidth: "zero", children: recommended.label }),
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _badge.Badge, { as: "span", variant: "secondary", size: "compact", shrink: false, children: text.pick(agentName) })
              ]
            }
          ),
          others.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", wrap: true, children: others.map((option) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _button.Button,
            {
              type: "button",
              variant: "outline",
              size: "sm",
              grow: true,
              "data-option": option.id,
              "aria-disabled": waiting || void 0,
              className: `${HELD_OPTION} ${_chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET}`,
              onClick: () => pick(option),
              children: option.label
            },
            option.id
          )) }) : null
        ] }) : null
      ] })
    }
  );
}





exports.sourcingBlockerLabels = sourcingBlockerLabels; exports.SOURCING_BLOCKER_MAX_ALTERNATIVES = SOURCING_BLOCKER_MAX_ALTERNATIVES; exports.SourcingBlockerCard = SourcingBlockerCard;
