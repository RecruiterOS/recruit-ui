"use strict";Object.defineProperty(exports, "__esModule", {value: true});

var _chunkD5BXTRVNcjs = require('./chunk-D5BXTRVN.cjs');

// src/recruit/sourcing-blocker-card.tsx
var _button = require('@epicbagel/saas-kit/primitives/button');
var _card = require('@epicbagel/saas-kit/primitives/card');
var _eyebrow = require('@epicbagel/saas-kit/primitives/eyebrow');
var _grid = require('@epicbagel/saas-kit/primitives/grid');
var _heading = require('@epicbagel/saas-kit/primitives/heading');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
var sourcingBlockerLabels = Object.freeze({
  requirement: "Your must-have",
  options: "Your answer",
  undo: "Undo"
});
var SOURCING_BLOCKER_MAX_ALTERNATIVES = 3;
var HELD = "aria-disabled:pointer-events-none aria-disabled:opacity-50";
var OPTION = `h-auto min-h-11 whitespace-normal py-2 ${HELD} ${_chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET}`;
function shown(node) {
  return node != null && node !== false && node !== "";
}
function useHeldWhile() {
  const [pending, setPending] = _react.useState.call(void 0, false);
  const run = (action) => {
    if (pending) return;
    let result;
    try {
      result = action();
    } catch (e) {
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
  const headingId = _react.useId.call(void 0, );
  const { pending, run } = useHeldWhile();
  const waiting = held || pending;
  if (resolution) {
    const undo = resolution.onUndo;
    return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _card.Card, { "data-slot": "sourcing-blocker-card", "data-resolved": "", surface: "muted", padding: "sm", width: "full", ...props, children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", justify: "between", children: [
      /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", minWidth: "zero", children: [
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.Check, size: "sm", tone: "primary" }),
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", size: "sm", weight: "medium", children: resolution.label })
      ] }),
      undo ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
        _button.Button,
        {
          type: "button",
          variant: "link",
          size: "sm",
          shrink: false,
          "aria-disabled": waiting || void 0,
          className: `${HELD} ${_chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET}`,
          onClick: () => {
            if (!waiting) run(undo);
          },
          children: text.undo
        }
      ) : null
    ] }) });
  }
  const options = [recommended, ...alternatives.slice(0, SOURCING_BLOCKER_MAX_ALTERNATIVES)];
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
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { id: headingId, level: headingLevel, spacing: "none", children: headline }),
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _card.Card, { "data-slot": "sourcing-blocker-requirement", surface: "muted", padding: "sm", width: "full", children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "xs", children: [
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _eyebrow.Eyebrow, { size: "sm", children: text.requirement }),
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "blockquote", weight: "medium", children: requirement })
        ] }) }),
        shown(reason) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", tone: "muted", children: reason }) : null,
        onPick ? (
          // Side by side where there is room, one under another on a phone.
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _grid.Grid,
            {
              role: "group",
              "aria-label": text.options,
              "data-slot": "sourcing-blocker-options",
              columns: options.length,
              gap: "sm",
              responsive: true,
              children: options.map((option, index) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                _button.Button,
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





exports.sourcingBlockerLabels = sourcingBlockerLabels; exports.SOURCING_BLOCKER_MAX_ALTERNATIVES = SOURCING_BLOCKER_MAX_ALTERNATIVES; exports.SourcingBlockerCard = SourcingBlockerCard;
