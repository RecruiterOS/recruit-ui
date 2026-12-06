"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/recruit/relative-date.tsx
var _react = require('react');
var _datefns = require('date-fns');




var _popover = require('@epicbagel/saas-kit/primitives/popover');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _jsxruntime = require('react/jsx-runtime');
function parseDateValue(value) {
  if (value == null || value === "") return null;
  let date;
  if (value instanceof Date) {
    date = new Date(value.getTime());
  } else if (typeof value === "number" && Number.isInteger(value) && value >= 1e3 && value <= 9999) {
    date = new Date(value, 0, 1);
  } else if (typeof value === "number") {
    date = new Date(Math.abs(value) < 1e12 ? value * 1e3 : value);
  } else {
    const calendar = value.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
    date = calendar ? new Date(Number(calendar[1]), Number(_nullishCoalesce(calendar[2], () => ( 1))) - 1, Number(_nullishCoalesce(calendar[3], () => ( 1)))) : new Date(value);
  }
  return Number.isNaN(date.getTime()) ? null : date;
}
function relativeDateLabel(value, now = /* @__PURE__ */ new Date()) {
  const date = parseDateValue(value);
  return date ? _datefns.intlFormatDistance.call(void 0, date, now, { locale: "en" }) : null;
}
function exactDateLabel(value) {
  const date = parseDateValue(value);
  if (!date) return null;
  const zone = _optionalChain([new Intl.DateTimeFormat("en-GB", { timeZoneName: "short" }), 'access', _ => _.formatToParts, 'call', _2 => _2(date), 'access', _3 => _3.find, 'call', _4 => _4((part) => part.type === "timeZoneName"), 'optionalAccess', _5 => _5.value]);
  return `${_datefns.format.call(void 0, date, "d MMM yyyy, HH:mm")}${zone ? ` ${zone}` : ""}`;
}
function RelativeDate({
  value,
  prefix,
  suffix,
  empty = "\u2014",
  size = "inherit",
  tone = "inherit",
  weight = "normal",
  now
}) {
  const [, refresh] = _react.useState.call(void 0, 0);
  _react.useEffect.call(void 0, () => {
    if (now) return;
    const timer = globalThis.setInterval(() => refresh((tick) => tick + 1), 6e4);
    return () => globalThis.clearInterval(timer);
  }, [now]);
  const parsed = _react.useMemo.call(void 0, () => parseDateValue(value), [value]);
  if (!parsed) return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _jsxruntime.Fragment, { children: empty });
  const relative = relativeDateLabel(parsed, _nullishCoalesce(now, () => ( /* @__PURE__ */ new Date())));
  const exact = exactDateLabel(parsed);
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _popover.Popover, { children: [
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _popover.PopoverTrigger, { asChild: true, children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
      _text.Text,
      {
        as: "span",
        variant: "inherit",
        size,
        tone,
        weight,
        role: "button",
        tabIndex: 0,
        "aria-label": `${relative}. Show date`,
        onClick: (event) => event.stopPropagation(),
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.currentTarget.click();
          }
        },
        style: {
          borderBottom: "1px dotted currentColor",
          borderRadius: 0,
          cursor: "pointer",
          textDecoration: "none"
        },
        children: [
          prefix,
          relative,
          suffix
        ]
      }
    ) }),
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _popover.PopoverContent, { align: "start", width: "sm", padding: "compact", children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", weight: "medium", numeric: "tabular", children: exact }) })
  ] });
}






exports.parseDateValue = parseDateValue; exports.relativeDateLabel = relativeDateLabel; exports.exactDateLabel = exactDateLabel; exports.RelativeDate = RelativeDate;
