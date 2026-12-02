"use strict";Object.defineProperty(exports, "__esModule", {value: true});// src/recruit/candidate-rank-badge.tsx
var _utils = require('@epicbagel/saas-kit/lib/utils');
var _badge = require('@epicbagel/saas-kit/primitives/badge');
var _jsxruntime = require('react/jsx-runtime');
var LABELS = {
  text: (rank, total) => total ? `#${rank} of ${total}` : `#${rank}`,
  name: (rank, total) => total ? `Rank ${rank} of ${total}` : `Rank ${rank}`
};
function CandidateRankBadge({
  rank,
  total,
  locale,
  size = "compact",
  variant = "outline",
  labels,
  className,
  ...props
}) {
  const text = { ...LABELS, ...labels };
  const format = new Intl.NumberFormat(locale);
  const shownRank = format.format(rank);
  const shownTotal = total === void 0 ? void 0 : format.format(total);
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _badge.Badge,
    {
      as: "span",
      variant,
      size,
      weight: "normal",
      shrink: true,
      "data-rank": rank,
      className: _utils.cn.call(void 0, "tabular-nums", className),
      ...props,
      children: [
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: text.text(shownRank, shownTotal) }),
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: "sr-only", children: text.name(shownRank, shownTotal) })
      ]
    }
  );
}



exports.CandidateRankBadge = CandidateRankBadge;
