"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

var _chunkGISXFPJUcjs = require('./chunk-GISXFPJU.cjs');


var _chunkK3VUGGWHcjs = require('./chunk-K3VUGGWH.cjs');

// src/recruit/lead-card.tsx
var _badge = require('@epicbagel/saas-kit/primitives/badge');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _interactivecard = require('@epicbagel/saas-kit/primitives/interactive-card');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _jsxruntime = require('react/jsx-runtime');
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
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _interactivecard.InteractiveCard,
    {
      radius: "lg",
      textSize: "sm",
      padding: "compact",
      display: "block",
      onClick: (event) => {
        if (_chunkK3VUGGWHcjs.shouldActivateCandidateCard.call(void 0, event)) onSelect();
      },
      "data-slot": "lead-card",
      "data-urgency": _nullishCoalesce(_optionalChain([nextStep, 'optionalAccess', _ => _.urgency]), () => ( "none")),
      "data-restricted": restricted || void 0,
      ...props,
      children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "span", gap: "sm", minWidth: "zero", textAlign: "start", children: [
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "span", direction: "horizontal", gap: "sm", align: "start", minWidth: "zero", children: [
          logo,
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "span", gap: "none", grow: true, minWidth: "zero", children: [
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", display: "block", weight: "medium", truncate: true, children: company }),
            shown(jobTitle) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", display: "block", size: "xs", tone: "muted", truncate: true, children: jobTitle }) : null
          ] }),
          restricted ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _badge.Badge, { as: "span", variant: "destructive", size: "micro", shrink: true, gap: "xs", children: [
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.Ban, size: "xs" }),
            restriction
          ] }) : null
        ] }),
        hasContact ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "span", display: "block", size: "xs", truncate: true, "data-slot": "lead-card-contact", children: [
          contact,
          shown(contact) && shown(contactTitle) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: " \xB7 " }) : null,
          shown(contactTitle) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", tone: "muted", children: contactTitle }) : null
        ] }) : null,
        shown(badges) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as: "span", direction: "horizontal", gap: "xs", align: "center", wrap: true, children: badges }) : null,
        nextStep ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _chunkGISXFPJUcjs.RecordNextStep, { as: "span", size: "compact", ...nextStep, labels: nextStepLabels }) : null,
        hasFoot ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "span", direction: "horizontal", gap: "sm", align: "center", justify: "between", minWidth: "zero", children: [
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "span", display: "block", size: "xs", tone: "muted", truncate: true, minWidth: "zero", children: [
            lastActivity,
            shown(lastActivity) && shown(lastActivityAt) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: " \xB7 " }) : null,
            lastActivityAt
          ] }),
          counts.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as: "span", direction: "horizontal", gap: "sm", align: "center", shrink: false, children: counts.map((count) => /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
            _stack.Stack,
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
                count.icon ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: count.icon, size: "xs" }) : null,
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", numeric: "tabular", children: count.value }),
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: "sr-only", children: ` ${count.label}` })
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





exports.LeadCard = LeadCard; exports.leadBoardLabels = leadBoardLabels; exports.leadBoardEmpty = leadBoardEmpty;
