"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

var _chunkD5BXTRVNcjs = require('./chunk-D5BXTRVN.cjs');

// src/recruit/lead-header.tsx
var _anchor = require('@epicbagel/saas-kit/primitives/anchor');
var _badge = require('@epicbagel/saas-kit/primitives/badge');
var _copybutton = require('@epicbagel/saas-kit/primitives/copy-button');
var _flexitem = require('@epicbagel/saas-kit/primitives/flex-item');
var _heading = require('@epicbagel/saas-kit/primitives/heading');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
var CHANNEL_LABELS = {
  group: "Contact",
  copy: (label) => `Copy ${label}`,
  copied: (label) => `Copied ${label}`,
  copyFailed: (label) => `Couldn't copy ${label}. Select it to copy it by hand.`
};
var isWebLink = (href) => /^https?:\/\//i.test(href);
function shown(node) {
  return node != null && node !== false && node !== "";
}
function LeadContactChannels({ channels, labels, ...props }) {
  const text = { ...CHANNEL_LABELS, ...labels };
  const [said, setSaid] = _react.useState.call(void 0, null);
  if (channels.length === 0) return null;
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "lead-contact-channels", gap: "none", ...props, children: [
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as: "ul", "aria-label": text.group, gap: "xs", children: channels.map((channel, index) => {
      const external = _nullishCoalesce(channel.external, () => ( (channel.href ? isWebLink(channel.href) : false)));
      const value = shown(channel.value) ? channel.value : channel.label;
      return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
        _stack.Stack,
        {
          as: "li",
          "data-channel": channel.kind,
          direction: "horizontal",
          gap: "sm",
          align: "center",
          minWidth: "zero",
          children: [
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: channel.icon, size: "sm", tone: "muted" }),
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _flexitem.FlexItem, { grow: true, minWidth: "zero", children: channel.href ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
              _anchor.Anchor,
              {
                href: channel.href,
                variant: "text",
                size: "sm",
                display: "inline-flex",
                title: channel.label,
                className: `max-w-full items-center ${_chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET}`,
                ...external ? { target: "_blank", rel: "noopener noreferrer" } : {},
                onClick: (event) => event.stopPropagation(),
                children: [
                  /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: "sr-only", children: `${channel.label}: ` }),
                  /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", truncate: true, minWidth: "zero", children: value })
                ]
              }
            ) : /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "span", display: "block", size: "sm", truncate: true, children: [
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: "sr-only", children: `${channel.label}: ` }),
              value
            ] }) }),
            channel.copyText ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
              _copybutton.CopyButton,
              {
                text: channel.copyText,
                size: "icon-sm",
                variant: "ghost",
                shrink: true,
                "aria-label": text.copy(channel.label),
                title: text.copy(channel.label),
                className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
                onCopied: (success) => setSaid((current) => ({
                  words: success ? text.copied(channel.label) : text.copyFailed(channel.label),
                  count: (_nullishCoalesce(_optionalChain([current, 'optionalAccess', _ => _.count]), () => ( 0))) + 1
                }))
              }
            ) : null
          ]
        },
        `${index}:${channel.kind}`
      );
    }) }),
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { role: "status", className: "sr-only", children: said ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { children: said.words }, said.count) : null })
  ] });
}
var HEADER_LABELS = {
  jobPost: "Job post",
  contact: "Hiring contact",
  channels: {}
};
function LeadHeader({
  company,
  logo,
  jobTitle,
  jobPostUrl,
  source,
  status,
  restriction,
  contact,
  channels = [],
  actions,
  titleLevel = 2,
  labels,
  ...props
}) {
  const text = { ...HEADER_LABELS, ...labels };
  const restricted = shown(restriction);
  const hasRole = shown(jobTitle) || Boolean(jobPostUrl);
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _stack.Stack,
    {
      as: "header",
      "data-slot": "lead-header",
      "data-restricted": restricted || void 0,
      gap: "md",
      ...props,
      children: [
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "md", align: "start", children: [
          logo,
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _flexitem.FlexItem, { grow: true, minWidth: "zero", children: [
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", wrap: true, children: [
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { level: 3, as: `h${titleLevel}`, children: company }),
              status,
              restricted ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _badge.Badge, { as: "span", variant: "destructive", size: "compact", gap: "xs", children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.Ban, size: "xs" }),
                restriction
              ] }) : null
            ] }),
            hasRole ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", wrap: true, marginTop: "xs", children: [
              shown(jobTitle) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", size: "sm", children: jobTitle }) : null,
              jobPostUrl ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
                _anchor.Anchor,
                {
                  href: jobPostUrl,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  variant: "text",
                  size: "sm",
                  display: "inline-flex",
                  className: `items-center gap-1 ${_chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET}`,
                  children: [
                    text.jobPost,
                    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ExternalLink, size: "xs" })
                  ]
                }
              ) : null
            ] }) : null,
            shown(source) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "xs", tone: "muted", marginTop: "xs", children: source }) : null
          ] }),
          shown(actions) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", shrink: false, children: actions }) : null
        ] }),
        contact ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "lead-header-contact", gap: "sm", surface: "muted", radius: "lg", padding: "compact", children: [
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "p", variant: "eyebrow", children: text.contact }),
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "compact", align: "start", children: [
            contact.avatar,
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _flexitem.FlexItem, { grow: true, minWidth: "zero", children: [
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { weight: "medium", children: contact.name }),
              shown(contact.title) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", tone: "muted", children: contact.title }) : null,
              channels.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, LeadContactChannels, { channels, labels: text.channels, className: "mt-2" }) : null
            ] })
          ] })
        ] }) : channels.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, LeadContactChannels, { channels, labels: text.channels }) : null
      ]
    }
  );
}




exports.LeadContactChannels = LeadContactChannels; exports.LeadHeader = LeadHeader;
