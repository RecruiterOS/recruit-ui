// src/recruit/candidate-shortlist-review.tsx
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Progress } from "@epicbagel/saas-kit/primitives/progress";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef
} from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
var candidateShortlistReviewLabels = {
  back: "Back",
  previous: "Previous person",
  next: "Next person",
  progress: ({ decided, total }) => `${decided} of ${total} decided`,
  progressBar: "Decided"
};
function CandidateShortlistReview({
  title,
  subtitle,
  titleLevel = 2,
  progress,
  onBack,
  onPrevious,
  onNext,
  list,
  alert,
  children,
  footer,
  detailKey,
  detailLabel,
  autoFocus = false,
  labels: labelOverrides,
  ...props
}) {
  const labels = { ...candidateShortlistReviewLabels, ...labelOverrides };
  const detailRef = useRef(null);
  const shownKey = useRef(detailKey);
  const percent = progress.total > 0 ? Math.round(progress.decided / progress.total * 100) : 0;
  const progressText = labels.progress(progress);
  useBrowserLayoutEffect(() => {
    if (autoFocus) detailRef.current?.focus({ preventScroll: true });
  }, []);
  useBrowserLayoutEffect(() => {
    if (shownKey.current === detailKey) return;
    shownKey.current = detailKey;
    const detail = detailRef.current;
    if (!detail) return;
    detail.scrollTop = 0;
    const active = document.activeElement;
    if (!active || active === document.body || detail.contains(active)) detail.focus({ preventScroll: true });
  }, [detailKey]);
  return /* @__PURE__ */ jsxs(
    Stack,
    {
      "data-slot": "candidate-shortlist-review",
      gap: "none",
      height: "full",
      minHeight: "zero",
      overflow: "hidden",
      ...props,
      children: [
        /* @__PURE__ */ jsxs(
          Stack,
          {
            "data-slot": "candidate-shortlist-review-header",
            direction: "horizontal",
            gap: "compact",
            align: "center",
            border: "bottom",
            paddingX: "md",
            paddingY: "sm",
            children: [
              /* @__PURE__ */ jsx(FlexItem, { shrink: false, children: /* @__PURE__ */ jsxs(Button, { type: "button", variant: "outline", size: "sm", onClick: onBack, children: [
                /* @__PURE__ */ jsx(Icon, { icon: ArrowLeft }),
                /* @__PURE__ */ jsx("span", { className: "max-md:sr-only", children: labels.back })
              ] }) }),
              /* @__PURE__ */ jsxs(FlexItem, { grow: true, minWidth: "zero", children: [
                /* @__PURE__ */ jsx(Heading, { level: 3, as: `h${titleLevel}`, truncate: true, children: title }),
                subtitle != null && subtitle !== false ? /* @__PURE__ */ jsx(Text, { variant: "small", tone: "muted", truncate: true, className: "max-md:hidden", children: subtitle }) : null,
                /* @__PURE__ */ jsx(Text, { variant: "small", tone: "muted", truncate: true, className: "md:hidden", children: progressText })
              ] }),
              /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "sm", align: "center", shrink: false, className: "max-md:hidden", "data-slot": "candidate-shortlist-review-progress", children: [
                /* @__PURE__ */ jsx(Text, { as: "span", variant: "small", tone: "muted", whitespace: "nowrap", children: progressText }),
                /* @__PURE__ */ jsx(
                  Progress,
                  {
                    value: percent,
                    className: "h-1 w-28",
                    "aria-label": labels.progressBar,
                    "aria-valuenow": percent,
                    "aria-valuetext": progressText
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "xs", shrink: false, children: [
                /* @__PURE__ */ jsx(Button, { type: "button", variant: "outline", size: "icon", "aria-label": labels.previous, title: labels.previous, disabled: !onPrevious, onClick: onPrevious, children: /* @__PURE__ */ jsx(Icon, { icon: ChevronLeft }) }),
                /* @__PURE__ */ jsx(Button, { type: "button", variant: "outline", size: "icon", "aria-label": labels.next, title: labels.next, disabled: !onNext, onClick: onNext, children: /* @__PURE__ */ jsx(Icon, { icon: ChevronRight }) })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "none", grow: true, minHeight: "zero", children: [
          list != null && list !== false ? /* @__PURE__ */ jsx(
            "div",
            {
              "data-slot": "candidate-shortlist-review-list",
              className: "hidden w-72 shrink-0 flex-col overflow-y-auto border-r md:flex lg:w-80",
              children: list
            }
          ) : null,
          /* @__PURE__ */ jsx(
            FlexItem,
            {
              ref: detailRef,
              "data-slot": "candidate-shortlist-review-detail",
              role: "region",
              "aria-label": detailLabel,
              tabIndex: -1,
              grow: true,
              minWidth: "zero",
              overflow: "y-auto",
              className: "outline-none",
              children: /* @__PURE__ */ jsxs(Stack, { gap: "md", className: "mx-auto w-full max-w-2xl px-4 py-6 md:px-8 md:py-8", children: [
                alert,
                children,
                footer
              ] })
            }
          )
        ] })
      ]
    }
  );
}
var candidateShortlistQueueLabels = {
  list: "People in this shortlist",
  yes: "Yes",
  no: "No"
};
function CandidateShortlistQueue({
  items,
  selectedId,
  onSelect,
  labels: labelOverrides,
  ...props
}) {
  const labels = { ...candidateShortlistQueueLabels, ...labelOverrides };
  return /* @__PURE__ */ jsx("nav", { "data-slot": "candidate-shortlist-queue", "aria-label": labels.list, ...props, children: /* @__PURE__ */ jsx("ul", { role: "list", className: "m-0 list-none p-0", children: items.map((item) => {
    const current = item.id === selectedId;
    return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "data-slot": "candidate-shortlist-queue-item",
        "aria-current": current ? "true" : void 0,
        onClick: () => onSelect(item.id),
        className: "flex w-full items-center gap-3 border-0 border-b bg-transparent px-4 py-3 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring aria-[current=true]:bg-muted",
        children: [
          item.avatar,
          /* @__PURE__ */ jsxs(FlexItem, { grow: true, minWidth: "zero", children: [
            /* @__PURE__ */ jsx(Text, { as: "span", display: "block", variant: "inherit", size: "sm", weight: current ? "semibold" : "medium", truncate: true, children: item.name }),
            item.headline != null ? /* @__PURE__ */ jsx(Text, { as: "span", display: "block", variant: "small", tone: "muted", truncate: true, children: item.headline }) : null
          ] }),
          item.grade,
          /* @__PURE__ */ jsx(Stack, { as: "span", direction: "horizontal", justify: "end", shrink: false, className: "w-12", children: item.decision === "yes" ? /* @__PURE__ */ jsxs(Text, { as: "span", display: "inline-flex", variant: "inherit", size: "xs", weight: "semibold", className: "items-center gap-0.5", children: [
            /* @__PURE__ */ jsx(Icon, { icon: Check, size: "xs" }),
            labels.yes
          ] }) : item.decision === "no" ? /* @__PURE__ */ jsxs(Text, { as: "span", display: "inline-flex", variant: "inherit", size: "xs", weight: "semibold", tone: "muted", className: "items-center gap-0.5", children: [
            /* @__PURE__ */ jsx(Icon, { icon: X, size: "xs" }),
            labels.no
          ] }) : null })
        ]
      }
    ) }, item.id);
  }) }) });
}
var candidateShortlistReviewSummaryLabels = {
  title: (total) => `All ${total} decided`,
  description: (yes, no) => `You said yes to ${yes} and no to ${no}.`,
  yes: (count) => `Yes (${count})`,
  no: (count) => `No (${count})`,
  noReason: "No reason given",
  back: "Back",
  reviewAgain: "Look through them again"
};
function CandidateShortlistReviewSummary({
  yes,
  no,
  onBack,
  onReviewAgain,
  titleLevel = 2,
  labels: labelOverrides,
  ...props
}) {
  const labels = { ...candidateShortlistReviewSummaryLabels, ...labelOverrides };
  const columnTag = titleLevel === 2 ? "h3" : "h4";
  const columns = [
    { key: "yes", heading: labels.yes(yes.length), people: yes },
    { key: "no", heading: labels.no(no.length), people: no }
  ];
  return /* @__PURE__ */ jsxs(Stack, { "data-slot": "candidate-shortlist-review-summary", gap: "lg", ...props, children: [
    /* @__PURE__ */ jsxs(Stack, { gap: "xs", children: [
      /* @__PURE__ */ jsx(Heading, { level: 2, as: `h${titleLevel}`, children: labels.title(yes.length + no.length) }),
      /* @__PURE__ */ jsx(Text, { variant: "muted", children: labels.description(yes.length, no.length) })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "grid gap-4 sm:grid-cols-2", children: columns.map((column) => /* @__PURE__ */ jsx(Card, { padding: "md", "data-decision": column.key, children: /* @__PURE__ */ jsxs(Stack, { gap: "compact", children: [
      /* @__PURE__ */ jsx(Heading, { level: 4, as: columnTag, children: column.heading }),
      column.people.length > 0 ? /* @__PURE__ */ jsx("ul", { role: "list", className: "m-0 flex list-none flex-col gap-3 p-0", children: column.people.map((person) => /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx(Text, { as: "span", display: "block", variant: "inherit", size: "sm", weight: "semibold", children: person.name }),
        /* @__PURE__ */ jsx(Text, { as: "span", display: "block", variant: "small", tone: "muted", children: person.reason ?? labels.noReason })
      ] }, person.id)) }) : null
    ] }) }, column.key)) }),
    /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "compact", wrap: true, children: [
      /* @__PURE__ */ jsxs(Button, { type: "button", onClick: onBack, children: [
        /* @__PURE__ */ jsx(Icon, { icon: ArrowLeft }),
        labels.back
      ] }),
      onReviewAgain ? /* @__PURE__ */ jsx(Button, { type: "button", variant: "outline", onClick: onReviewAgain, children: labels.reviewAgain }) : null
    ] })
  ] });
}

export {
  candidateShortlistReviewLabels,
  CandidateShortlistReview,
  candidateShortlistQueueLabels,
  CandidateShortlistQueue,
  candidateShortlistReviewSummaryLabels,
  CandidateShortlistReviewSummary
};
