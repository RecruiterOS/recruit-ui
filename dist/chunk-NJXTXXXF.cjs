"use strict";Object.defineProperty(exports, "__esModule", {value: true});


var _chunkK4NZRRJKcjs = require('./chunk-K4NZRRJK.cjs');

// src/recruit/candidate-profile.tsx
var _utils = require('@epicbagel/saas-kit/lib/utils');
var _contactheader = require('@epicbagel/saas-kit/primitives/contact-header');
var _flexitem = require('@epicbagel/saas-kit/primitives/flex-item');
var _heading = require('@epicbagel/saas-kit/primitives/heading');
var _panelsection = require('@epicbagel/saas-kit/primitives/panel-section');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _jsxruntime = require('react/jsx-runtime');
function CandidateProfile({
  header,
  children,
  footer,
  printMode = "default",
  className,
  ...props
}) {
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _stack.Stack,
    {
      as: "article",
      "data-slot": "candidate-profile",
      gap: "none",
      surface: "card",
      radius: "xl",
      overflow: "hidden",
      className: _utils.cn.call(void 0, printMode === "flat" && "print:border-0 print:shadow-none", className),
      ...props,
      children: [
        header,
        children,
        footer
      ]
    }
  );
}
var ASIDE_IDENTITY = "basis-[min(16rem,calc(100%-3.5rem))]";
function ProfileIdentity({
  level,
  avatar,
  name,
  status,
  meta,
  actions
}) {
  if (level === 1) {
    return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _contactheader.ContactHeader,
      {
        avatar,
        name,
        status,
        meta,
        actions,
        spacing: "none"
      }
    );
  }
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "md", align: "start", children: [
    avatar ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _flexitem.FlexItem, { shrink: false, children: avatar }) : null,
    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _flexitem.FlexItem, { grow: true, minWidth: "zero", children: [
      /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "compact", align: "start", justify: "between", children: [
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { level: 2, as: `h${level}`, className: "min-w-0 text-xl md:text-2xl", children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, "span", { className: "inline-flex min-w-0 max-w-full items-center gap-2", children: [
          name,
          status
        ] }) }),
        actions ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { direction: "horizontal", align: "center", shrink: false, className: "gap-1.5", children: actions }) : null
      ] }),
      meta ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { direction: "horizontal", align: "center", wrap: true, className: "mt-1.5 gap-1.5", children: meta }) : null
    ] })
  ] });
}
function CandidateProfileHeader({
  name,
  avatar,
  cover,
  coverSeed,
  coverSize,
  eyebrow,
  status,
  meta,
  summary,
  actions,
  actionsPlacement = "name",
  padding = "lg",
  titleLevel = 1,
  className,
  ...props
}) {
  const aside = actionsPlacement === "aside" && actions != null;
  const identity = /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    ProfileIdentity,
    {
      level: titleLevel,
      avatar,
      name,
      status,
      meta,
      actions: aside ? void 0 : actions
    }
  );
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _chunkK4NZRRJKcjs.CandidateCoverHeader,
    {
      cover,
      coverFallback: padding === "none" ? "none" : "stock",
      coverSeed: _chunkK4NZRRJKcjs.candidateCoverSeed.call(void 0, coverSeed, name),
      coverSize,
      padding,
      "data-slot": "candidate-profile-header",
      className,
      ...props,
      children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "sm", children: [
        eyebrow != null ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "eyebrow", children: eyebrow }) : null,
        aside ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "start", wrap: true, children: [
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _flexitem.FlexItem, { grow: true, minWidth: "zero", className: ASIDE_IDENTITY, children: identity }),
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _stack.Stack,
            {
              "data-slot": "candidate-profile-header-actions",
              direction: "horizontal",
              gap: "xs",
              align: "center",
              shrink: false,
              children: actions
            }
          )
        ] }) : identity,
        summary != null ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "muted", size: "sm", children: summary }) : null
      ] })
    }
  );
}
function CandidateProfileBody({
  children,
  divided = false,
  className,
  ...props
}) {
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _panelsection.PanelSection,
    {
      as: "div",
      "data-slot": "candidate-profile-body",
      border: "top",
      className: _utils.cn.call(void 0, divided && "divide-y", className),
      ...props,
      children
    }
  );
}
var FOOTER_JUSTIFY = {
  start: "",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between"
};
function CandidateProfileFooter({
  children,
  justify = "start",
  padding = "default",
  printVisibility = "visible",
  className,
  ...props
}) {
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _panelsection.PanelSection,
    {
      as: "footer",
      "data-slot": "candidate-profile-footer",
      border: "top",
      layout: "row",
      gap: "sm",
      padding,
      className: _utils.cn.call(void 0,
        FOOTER_JUSTIFY[justify],
        printVisibility === "hidden" && "print:hidden",
        className
      ),
      ...props,
      children
    }
  );
}






exports.CandidateProfile = CandidateProfile; exports.CandidateProfileHeader = CandidateProfileHeader; exports.CandidateProfileBody = CandidateProfileBody; exports.CandidateProfileFooter = CandidateProfileFooter;
