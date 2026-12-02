// src/recruit/candidate-rank-badge.tsx
import { cn } from "@epicbagel/saas-kit/lib/utils";
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { jsx, jsxs } from "react/jsx-runtime";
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
  return /* @__PURE__ */ jsxs(
    Badge,
    {
      as: "span",
      variant,
      size,
      weight: "normal",
      shrink: true,
      "data-rank": rank,
      className: cn("tabular-nums", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: text.text(shownRank, shownTotal) }),
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: text.name(shownRank, shownTotal) })
      ]
    }
  );
}

export {
  CandidateRankBadge
};
