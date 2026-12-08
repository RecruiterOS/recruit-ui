import {
  CandidateCoverHeader,
  candidateCoverSeed
} from "./chunk-KM4DXNHH.js";

// src/recruit/candidate-shortlist-review.tsx
import { cn } from "@epicbagel/saas-kit/lib/utils";
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Grid } from "@epicbagel/saas-kit/primitives/grid";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Inset } from "@epicbagel/saas-kit/primitives/inset";
import { InteractiveCard } from "@epicbagel/saas-kit/primitives/interactive-card";
import { List, ListItem } from "@epicbagel/saas-kit/primitives/list";
import { Progress } from "@epicbagel/saas-kit/primitives/progress";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { useIsMobile } from "@epicbagel/saas-kit/hooks/use-mobile";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { createPortal } from "react-dom";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
var SHORTLIST_SWIPE_DISTANCE = 60;
var SWIPE_HORIZONTAL_RATIO = 2;
var SWIPE_MAX_MS = 800;
var SWIPE_IGNORED = 'a, button, input, textarea, select, label, summary, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="slider"], [contenteditable=""], [contenteditable="true"], [data-no-swipe]';
var OPEN_DIALOG = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [aria-modal="true"]';
function useSwipeNavigation(area, { enabled, onNext, onPrevious }) {
  const start = useRef(null);
  if (!enabled) return {};
  return {
    onTouchStart(event) {
      const target = event.target;
      const touch = event.touches[0];
      start.current = null;
      if (event.touches.length !== 1 || !touch || !target) return;
      if (!area.current?.contains(target) || target.closest(SWIPE_IGNORED)) return;
      if (document.querySelector(OPEN_DIALOG)) return;
      if ((window.visualViewport?.scale ?? 1) > 1) return;
      start.current = { x: touch.clientX, y: touch.clientY, at: Date.now() };
    },
    onTouchEnd(event) {
      const from = start.current;
      start.current = null;
      const touch = event.changedTouches[0];
      if (!from || !touch || event.touches.length > 0) return;
      const dx = touch.clientX - from.x;
      const dy = touch.clientY - from.y;
      if (Math.abs(dx) < SHORTLIST_SWIPE_DISTANCE || Math.abs(dx) < SWIPE_HORIZONTAL_RATIO * Math.abs(dy)) return;
      if (Date.now() - from.at > SWIPE_MAX_MS) return;
      if (window.getSelection()?.toString()) return;
      if (document.querySelector(OPEN_DIALOG)) return;
      if (dx < 0) onNext?.();
      else onPrevious?.();
    },
    onTouchCancel() {
      start.current = null;
    }
  };
}
var ReviewActionsOutlet = createContext(void 0);
function CandidateShortlistReviewActions({ children }) {
  const outlet = useContext(ReviewActionsOutlet);
  if (outlet === void 0) return /* @__PURE__ */ jsx(Fragment, { children });
  return outlet ? createPortal(children, outlet) : null;
}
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
  actions,
  detailKey,
  detailLabel,
  autoFocus = false,
  swipe = true,
  labels: labelOverrides,
  ...props
}) {
  const labels = { ...candidateShortlistReviewLabels, ...labelOverrides };
  const isMobile = useIsMobile();
  const detailRef = useRef(null);
  const [actionsOutlet, setActionsOutlet] = useState(null);
  const swiping = swipe && isMobile;
  const swipeHandlers = useSwipeNavigation(detailRef, { enabled: swiping, onNext, onPrevious });
  const shownKey = useRef(detailKey);
  const percent = progress.total > 0 ? Math.round(progress.decided / progress.total * 100) : 0;
  const progressText = labels.progress(progress);
  const hasList = list != null && list !== false && !isMobile;
  const progressBlock = /* @__PURE__ */ jsxs(Stack, { gap: "none", children: [
    /* @__PURE__ */ jsx(Text, { as: "span", display: "block", variant: "small", tone: "muted", whitespace: "nowrap", truncate: true, children: progressText }),
    /* @__PURE__ */ jsx(
      Progress,
      {
        value: percent,
        className: "h-1",
        "aria-label": labels.progressBar,
        "aria-valuenow": percent,
        "aria-valuetext": progressText
      }
    )
  ] });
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
  return /* @__PURE__ */ jsx(ReviewActionsOutlet.Provider, { value: actionsOutlet, children: /* @__PURE__ */ jsxs(
    Stack,
    {
      "data-slot": "candidate-shortlist-review",
      gap: "none",
      height: "full",
      minHeight: "zero",
      overflow: "hidden",
      ...props,
      className: cn("@container/shortlist-review", props.className),
      children: [
        /* @__PURE__ */ jsxs(
          Stack,
          {
            "data-slot": "candidate-shortlist-review-header",
            direction: "horizontal",
            gap: "compact",
            align: "center",
            wrap: true,
            paddingX: "md",
            paddingY: "sm",
            children: [
              isMobile ? (
                // The arrow alone, so the title keeps its room; the words still name it.
                /* @__PURE__ */ jsx(Button, { type: "button", variant: "outline-subtle", size: "icon", shrink: true, onClick: onBack, "aria-label": labels.back, title: labels.back, children: /* @__PURE__ */ jsx(Icon, { icon: ArrowLeft }) })
              ) : /* @__PURE__ */ jsxs(Button, { type: "button", variant: "outline-subtle", size: "sm", shrink: true, onClick: onBack, children: [
                /* @__PURE__ */ jsx(Icon, { icon: ArrowLeft }),
                labels.back
              ] }),
              /* @__PURE__ */ jsxs(FlexItem, { grow: true, minWidth: "zero", className: "basis-0", children: [
                /* @__PURE__ */ jsx(Heading, { level: 3, as: `h${titleLevel}`, truncate: true, children: title }),
                isMobile ? /* @__PURE__ */ jsx(Text, { variant: "small", tone: "muted", truncate: true, children: progressText }) : subtitle != null && subtitle !== false ? /* @__PURE__ */ jsx(Text, { variant: "small", tone: "muted", truncate: true, children: subtitle }) : null
              ] }),
              isMobile || hasList ? null : (
                // With no list to stand under, the progress is one of the header
                // row's own items, sized by the row so it never spills over the buttons.
                /* @__PURE__ */ jsx(FlexItem, { "data-slot": "candidate-shortlist-review-progress", basis: "sm", minWidth: "zero", overflow: "hidden", children: progressBlock })
              ),
              /* @__PURE__ */ jsxs(
                Stack,
                {
                  "data-slot": "candidate-shortlist-review-controls",
                  direction: "horizontal",
                  gap: "sm",
                  align: "center",
                  className: "contents @3xl/shortlist-review:flex @3xl/shortlist-review:shrink-0",
                  children: [
                    /* @__PURE__ */ jsx(Button, { type: "button", variant: "outline-subtle", size: "icon", "aria-label": labels.previous, title: labels.previous, disabled: !onPrevious, onClick: onPrevious, children: /* @__PURE__ */ jsx(Icon, { icon: ChevronLeft }) }),
                    /* @__PURE__ */ jsx(
                      Stack,
                      {
                        ref: setActionsOutlet,
                        "data-slot": "candidate-shortlist-review-actions",
                        direction: "horizontal",
                        gap: "sm",
                        align: "center",
                        className: "order-last basis-full empty:hidden @3xl/shortlist-review:order-none @3xl/shortlist-review:shrink-0 @3xl/shortlist-review:basis-auto",
                        children: actions
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      Button,
                      {
                        type: "button",
                        variant: "outline-subtle",
                        size: "icon",
                        "aria-label": labels.next,
                        title: labels.next,
                        disabled: !onNext,
                        onClick: onNext,
                        className: "-ml-2 @3xl/shortlist-review:ml-0",
                        children: /* @__PURE__ */ jsx(Icon, { icon: ChevronRight })
                      }
                    )
                  ]
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "none", grow: true, minHeight: "zero", children: [
          hasList ? (
            // Its basis, whatever its rows hold: they truncate inside it.
            /* @__PURE__ */ jsx(FlexItem, { "data-slot": "candidate-shortlist-review-list", basis: "lg", shrink: false, minWidth: "zero", children: /* @__PURE__ */ jsxs(Stack, { height: "full", gap: "none", border: "top", children: [
              /* @__PURE__ */ jsx(Stack, { grow: true, minHeight: "zero", overflow: "y-auto", children: list }),
              /* @__PURE__ */ jsx(Stack, { "data-slot": "candidate-shortlist-review-progress", border: "top", paddingX: "md", paddingY: "sm", children: progressBlock })
            ] }) })
          ) : null,
          /* @__PURE__ */ jsx(
            Stack,
            {
              ref: detailRef,
              "data-slot": "candidate-shortlist-review-detail",
              role: "region",
              "aria-label": detailLabel,
              tabIndex: -1,
              className: cn("outline-none", swiping && "touch-pan-y"),
              surface: "muted",
              gap: "none",
              grow: true,
              minWidth: "zero",
              overflow: "y-auto",
              ...swipeHandlers,
              children: /* @__PURE__ */ jsx(Inset, { space: "md", children: /* @__PURE__ */ jsxs(Grid, { columns: 1, gap: "md", maxWidth: "xl", centered: true, className: "motion-safe:animate-soft-rise", children: [
                alert,
                children,
                footer
              ] }, detailKey) })
            }
          )
        ] })
      ]
    }
  ) });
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
  return /* @__PURE__ */ jsx(Inset, { as: "nav", space: "xs", "data-slot": "candidate-shortlist-queue", "aria-label": labels.list, ...props, children: /* @__PURE__ */ jsx(List, { spacing: "tight", children: items.map((item) => {
    const current = item.id === selectedId;
    const covered = item.cover !== null;
    return /* @__PURE__ */ jsx(ListItem, { children: /* @__PURE__ */ jsx(
      InteractiveCard,
      {
        as: "div",
        "data-slot": "candidate-shortlist-queue-item",
        selected: current,
        onClick: () => onSelect(item.id),
        clip: true,
        radius: "lg",
        borderWidth: "thin",
        display: "block",
        textSize: "sm",
        className: "cursor-pointer",
        children: /* @__PURE__ */ jsxs(
          CandidateCoverHeader,
          {
            cover: item.cover,
            coverFallback: "stock",
            coverSeed: candidateCoverSeed(item.coverSeed, item.name),
            coverSize: "compact",
            padding: "row",
            children: [
              covered && item.avatar != null ? (
                // Half over the cover, ringed in the card's surface, with the name under it.
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    "data-slot": "candidate-shortlist-queue-avatar",
                    className: "relative -mt-6 mb-1 block w-fit rounded-full ring-2 ring-card",
                    children: item.avatar
                  }
                )
              ) : null,
              /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "compact", align: "center", children: [
                covered ? null : item.avatar,
                /* @__PURE__ */ jsxs(Stack, { gap: "none", grow: true, minWidth: "zero", children: [
                  /* @__PURE__ */ jsx(Text, { as: "span", display: "block", variant: "inherit", weight: current ? "semibold" : "medium", truncate: true, children: item.name }),
                  item.headline != null ? /* @__PURE__ */ jsx(Text, { as: "span", display: "block", variant: "small", tone: "muted", truncate: true, children: item.headline }) : null
                ] }),
                item.grade,
                item.decision === "yes" ? /* @__PURE__ */ jsxs(Badge, { as: "span", variant: "secondary", size: "micro-compact", gap: "xs", weight: "semibold", shrink: true, children: [
                  /* @__PURE__ */ jsx(Icon, { icon: Check, size: "xs" }),
                  labels.yes
                ] }) : item.decision === "no" ? /* @__PURE__ */ jsxs(Badge, { as: "span", variant: "outline", size: "micro-compact", gap: "xs", weight: "semibold", shrink: true, children: [
                  /* @__PURE__ */ jsx(Icon, { icon: X, size: "xs" }),
                  labels.no
                ] }) : null
              ] })
            ]
          }
        )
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
    /* @__PURE__ */ jsx(Grid, { columns: 2, gap: "md", children: columns.map((column) => /* @__PURE__ */ jsx(Card, { padding: "md", "data-decision": column.key, children: /* @__PURE__ */ jsxs(Stack, { gap: "compact", children: [
      /* @__PURE__ */ jsx(Heading, { level: 4, as: columnTag, children: column.heading }),
      column.people.length > 0 ? /* @__PURE__ */ jsx(List, { spacing: "normal", children: column.people.map((person) => /* @__PURE__ */ jsxs(ListItem, { children: [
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
  SHORTLIST_SWIPE_DISTANCE,
  CandidateShortlistReviewActions,
  candidateShortlistReviewLabels,
  CandidateShortlistReview,
  candidateShortlistQueueLabels,
  CandidateShortlistQueue,
  candidateShortlistReviewSummaryLabels,
  CandidateShortlistReviewSummary
};
