"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/recruit/record-next-step.tsx
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _jsxruntime = require('react/jsx-runtime');
var DEFAULT_LABELS = {
  urgency: { now: "Act now", overdue: "Overdue", due: "", waiting: "", none: "" }
};
var GLYPHS = {
  now: _lucidereact.Zap,
  overdue: _lucidereact.AlarmClock,
  due: _lucidereact.Clock,
  waiting: _lucidereact.Hourglass,
  none: _lucidereact.ArrowRight
};
var GLYPH_TONES = {
  now: "warning",
  overdue: "destructive",
  due: "inherit",
  waiting: "muted",
  none: "muted"
};
var EMPHASISED = /* @__PURE__ */ new Set(["now", "overdue"]);
function shown(node) {
  return node != null && node !== false && node !== "";
}
function RecordNextStep({
  step,
  due,
  dueDateTime,
  urgency = "none",
  icon,
  size = "compact",
  action,
  as = "div",
  labels,
  ...props
}) {
  const word = _nullishCoalesce(_optionalChain([labels, 'optionalAccess', _ => _.urgency, 'optionalAccess', _2 => _2[urgency]]), () => ( DEFAULT_LABELS.urgency[urgency]));
  const compact = size === "compact";
  const emphasised = EMPHASISED.has(urgency);
  const Due = dueDateTime ? "time" : "span";
  const glyph = /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _nullishCoalesce(icon, () => ( GLYPHS[urgency])), size: compact ? "xs" : "sm", tone: GLYPH_TONES[urgency], filled: urgency === "now" });
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _stack.Stack,
    {
      as,
      "data-slot": "record-next-step",
      "data-urgency": urgency,
      direction: "horizontal",
      gap: "xs",
      align: compact ? "center" : "start",
      minWidth: "zero",
      ...props,
      children: [
        compact ? glyph : (
          // A box one line of the step's own text tall, with the glyph in its
          // middle: it sits on the first line however tall the theme's lines
          // are, and stays there when the step wraps.
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", size: "sm", shrink: false, "data-slot": "record-next-step-glyph", className: "inline-flex h-[1lh] items-center", children: glyph })
        ),
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
          _text.Text,
          {
            as: "span",
            display: "block",
            grow: true,
            minWidth: "zero",
            size: compact ? "xs" : "sm",
            weight: emphasised ? "semibold" : "normal",
            tone: urgency === "waiting" || urgency === "none" ? "muted" : "inherit",
            truncate: compact,
            children: [
              word ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: "sr-only", children: `${word}: ` }) : null,
              step,
              shown(due) ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "span", variant: "inherit", tone: "muted", weight: "normal", children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: " \xB7 " }),
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, Due, { ...dueDateTime ? { dateTime: dueDateTime } : {}, children: due })
              ] }) : null
            ]
          }
        ),
        shown(action) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as: "span", direction: "horizontal", align: "center", shrink: false, children: action }) : null
      ]
    }
  );
}



exports.RecordNextStep = RecordNextStep;
