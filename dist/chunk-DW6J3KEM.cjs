"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/recruit/record-notice-list.tsx
var _flexitem = require('@epicbagel/saas-kit/primitives/flex-item');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _panelsection = require('@epicbagel/saas-kit/primitives/panel-section');
var _sectionheader = require('@epicbagel/saas-kit/primitives/section-header');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
var DEFAULT_TONE_WORDS = {
  info: "Note",
  warning: "Warning",
  error: "Problem"
};
var GLYPHS = {
  info: _lucidereact.Info,
  warning: _lucidereact.TriangleAlert,
  error: _lucidereact.CircleAlert
};
var GLYPH_TONES = {
  info: "muted",
  warning: "warning",
  error: "destructive"
};
function shown(node) {
  return node != null && node !== false && node !== "";
}
function RecordNoticeList({
  notices,
  title = "Notices",
  border = "none",
  labels,
  ...props
}) {
  const titleId = _react.useId.call(void 0, );
  if (notices.length === 0) return null;
  const words = { ...DEFAULT_TONE_WORDS, ..._optionalChain([labels, 'optionalAccess', _ => _.tone]) };
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _panelsection.PanelSection, { "data-slot": "record-notice-list", "aria-labelledby": titleId, border, ...props, children: [
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _sectionheader.SectionHeader, { id: titleId, label: title, count: notices.length }),
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as: "ul", gap: "xs", children: notices.map((notice) => {
      const tone = _nullishCoalesce(notice.tone, () => ( "warning"));
      const hasMeta = shown(notice.source) || shown(notice.timestamp);
      return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
        _stack.Stack,
        {
          as: "li",
          "data-slot": "record-notice",
          "data-tone": tone,
          direction: "horizontal",
          gap: "sm",
          align: "start",
          surface: "muted",
          radius: "md",
          padding: "sm",
          textSize: "xs",
          children: [
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: GLYPHS[tone], size: "sm", tone: GLYPH_TONES[tone], align: "start" }),
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _flexitem.FlexItem, { grow: true, minWidth: "zero", children: [
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "p", variant: "inherit", weight: "medium", children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: "sr-only", children: `${words[tone]}: ` }),
                notice.title
              ] }),
              shown(notice.detail) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "p", variant: "inherit", tone: "muted", marginTop: "tight", children: notice.detail }) : null,
              hasMeta ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "p", variant: "inherit", tone: "muted", marginTop: "tight", children: [
                notice.source,
                shown(notice.source) && shown(notice.timestamp) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: " \xB7 " }) : null,
                notice.timestamp
              ] }) : null
            ] }),
            shown(notice.action) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { direction: "horizontal", align: "center", shrink: false, children: notice.action }) : null
          ]
        },
        notice.id
      );
    }) })
  ] });
}



exports.RecordNoticeList = RecordNoticeList;
