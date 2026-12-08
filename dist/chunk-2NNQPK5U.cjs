"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }


var _chunkI7ZMBYGAcjs = require('./chunk-I7ZMBYGA.cjs');

// src/recruit/candidate-shortlist-review.tsx
var _utils = require('@epicbagel/saas-kit/lib/utils');
var _badge = require('@epicbagel/saas-kit/primitives/badge');
var _button = require('@epicbagel/saas-kit/primitives/button');
var _card = require('@epicbagel/saas-kit/primitives/card');
var _flexitem = require('@epicbagel/saas-kit/primitives/flex-item');
var _grid = require('@epicbagel/saas-kit/primitives/grid');
var _heading = require('@epicbagel/saas-kit/primitives/heading');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _inset = require('@epicbagel/saas-kit/primitives/inset');
var _interactivecard = require('@epicbagel/saas-kit/primitives/interactive-card');
var _list = require('@epicbagel/saas-kit/primitives/list');
var _progress = require('@epicbagel/saas-kit/primitives/progress');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _usemobile = require('@epicbagel/saas-kit/hooks/use-mobile');
var _lucidereact = require('lucide-react');







var _react = require('react');
var _reactdom = require('react-dom');
var _jsxruntime = require('react/jsx-runtime');
var useBrowserLayoutEffect = typeof window === "undefined" ? _react.useEffect : _react.useLayoutEffect;
var SHORTLIST_SWIPE_DISTANCE = 60;
var SWIPE_HORIZONTAL_RATIO = 2;
var SWIPE_MAX_MS = 800;
var SWIPE_IGNORED = 'a, button, input, textarea, select, label, summary, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="slider"], [contenteditable=""], [contenteditable="true"], [data-no-swipe]';
var OPEN_DIALOG = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [aria-modal="true"]';
function useSwipeNavigation(area, { enabled, onNext, onPrevious }) {
  const start = _react.useRef.call(void 0, null);
  if (!enabled) return {};
  return {
    onTouchStart(event) {
      const target = event.target;
      const touch = event.touches[0];
      start.current = null;
      if (event.touches.length !== 1 || !touch || !target) return;
      if (!_optionalChain([area, 'access', _ => _.current, 'optionalAccess', _2 => _2.contains, 'call', _3 => _3(target)]) || target.closest(SWIPE_IGNORED)) return;
      if (document.querySelector(OPEN_DIALOG)) return;
      if ((_nullishCoalesce(_optionalChain([window, 'access', _4 => _4.visualViewport, 'optionalAccess', _5 => _5.scale]), () => ( 1))) > 1) return;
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
      if (_optionalChain([window, 'access', _6 => _6.getSelection, 'call', _7 => _7(), 'optionalAccess', _8 => _8.toString, 'call', _9 => _9()])) return;
      if (document.querySelector(OPEN_DIALOG)) return;
      if (dx < 0) _optionalChain([onNext, 'optionalCall', _10 => _10()]);
      else _optionalChain([onPrevious, 'optionalCall', _11 => _11()]);
    },
    onTouchCancel() {
      start.current = null;
    }
  };
}
var ReviewActionsOutlet = _react.createContext.call(void 0, void 0);
function CandidateShortlistReviewActions({ children }) {
  const outlet = _react.useContext.call(void 0, ReviewActionsOutlet);
  if (outlet === void 0) return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _jsxruntime.Fragment, { children });
  return outlet ? _reactdom.createPortal.call(void 0, children, outlet) : null;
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
  const isMobile = _usemobile.useIsMobile.call(void 0, );
  const detailRef = _react.useRef.call(void 0, null);
  const [actionsOutlet, setActionsOutlet] = _react.useState.call(void 0, null);
  const swiping = swipe && isMobile;
  const swipeHandlers = useSwipeNavigation(detailRef, { enabled: swiping, onNext, onPrevious });
  const shownKey = _react.useRef.call(void 0, detailKey);
  const percent = progress.total > 0 ? Math.round(progress.decided / progress.total * 100) : 0;
  const progressText = labels.progress(progress);
  const hasList = list != null && list !== false && !isMobile;
  const progressBlock = /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "none", children: [
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", display: "block", variant: "small", tone: "muted", whitespace: "nowrap", truncate: true, children: progressText }),
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _progress.Progress,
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
    if (autoFocus) _optionalChain([detailRef, 'access', _12 => _12.current, 'optionalAccess', _13 => _13.focus, 'call', _14 => _14({ preventScroll: true })]);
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
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, ReviewActionsOutlet.Provider, { value: actionsOutlet, children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _stack.Stack,
    {
      "data-slot": "candidate-shortlist-review",
      gap: "none",
      height: "full",
      minHeight: "zero",
      overflow: "hidden",
      ...props,
      className: _utils.cn.call(void 0, "@container/shortlist-review", props.className),
      children: [
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
          _stack.Stack,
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
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _button.Button, { type: "button", variant: "outline-subtle", size: "icon", shrink: true, onClick: onBack, "aria-label": labels.back, title: labels.back, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ArrowLeft }) })
              ) : /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _button.Button, { type: "button", variant: "outline-subtle", size: "sm", shrink: true, onClick: onBack, children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ArrowLeft }),
                labels.back
              ] }),
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _flexitem.FlexItem, { grow: true, minWidth: "zero", className: "basis-0", children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { level: 3, as: `h${titleLevel}`, truncate: true, children: title }),
                isMobile ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "small", tone: "muted", truncate: true, children: progressText }) : subtitle != null && subtitle !== false ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "small", tone: "muted", truncate: true, children: subtitle }) : null
              ] }),
              isMobile || hasList ? null : (
                // With no list to stand under, the progress is one of the header
                // row's own items, sized by the row so it never spills over the buttons.
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _flexitem.FlexItem, { "data-slot": "candidate-shortlist-review-progress", basis: "sm", minWidth: "zero", overflow: "hidden", children: progressBlock })
              ),
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
                _stack.Stack,
                {
                  "data-slot": "candidate-shortlist-review-controls",
                  direction: "horizontal",
                  gap: "sm",
                  align: "center",
                  className: "contents @3xl/shortlist-review:flex @3xl/shortlist-review:shrink-0",
                  children: [
                    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _button.Button, { type: "button", variant: "outline-subtle", size: "icon", "aria-label": labels.previous, title: labels.previous, disabled: !onPrevious, onClick: onPrevious, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ChevronLeft }) }),
                    /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                      _stack.Stack,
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
                    /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                      _button.Button,
                      {
                        type: "button",
                        variant: "outline-subtle",
                        size: "icon",
                        "aria-label": labels.next,
                        title: labels.next,
                        disabled: !onNext,
                        onClick: onNext,
                        className: "-ml-2 @3xl/shortlist-review:ml-0",
                        children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ChevronRight })
                      }
                    )
                  ]
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "none", grow: true, minHeight: "zero", children: [
          hasList ? (
            // Its basis, whatever its rows hold: they truncate inside it.
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _flexitem.FlexItem, { "data-slot": "candidate-shortlist-review-list", basis: "lg", shrink: false, minWidth: "zero", children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { height: "full", gap: "none", border: "top", children: [
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { grow: true, minHeight: "zero", overflow: "y-auto", children: list }),
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { "data-slot": "candidate-shortlist-review-progress", border: "top", paddingX: "md", paddingY: "sm", children: progressBlock })
            ] }) })
          ) : null,
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _stack.Stack,
            {
              ref: detailRef,
              "data-slot": "candidate-shortlist-review-detail",
              role: "region",
              "aria-label": detailLabel,
              tabIndex: -1,
              className: _utils.cn.call(void 0, "outline-none", swiping && "touch-pan-y"),
              surface: "muted",
              gap: "none",
              grow: true,
              minWidth: "zero",
              overflow: "y-auto",
              ...swipeHandlers,
              children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _inset.Inset, { space: "md", children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _grid.Grid, { columns: 1, gap: "md", maxWidth: "xl", centered: true, className: "motion-safe:animate-soft-rise", children: [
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
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _inset.Inset, { as: "nav", space: "xs", "data-slot": "candidate-shortlist-queue", "aria-label": labels.list, ...props, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _list.List, { spacing: "tight", children: items.map((item) => {
    const current = item.id === selectedId;
    const covered = item.cover !== null;
    return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _list.ListItem, { children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _interactivecard.InteractiveCard,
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
        children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
          _chunkI7ZMBYGAcjs.CandidateCoverHeader,
          {
            cover: item.cover,
            coverFallback: "stock",
            coverSeed: _chunkI7ZMBYGAcjs.candidateCoverSeed.call(void 0, item.coverSeed, item.name),
            coverSize: "compact",
            padding: "row",
            children: [
              covered && item.avatar != null ? (
                // Half over the cover, ringed in the card's surface, with the name under it.
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                  "span",
                  {
                    "data-slot": "candidate-shortlist-queue-avatar",
                    className: "relative -mt-6 mb-1 block w-fit rounded-full ring-2 ring-card",
                    children: item.avatar
                  }
                )
              ) : null,
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "compact", align: "center", children: [
                covered ? null : item.avatar,
                /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "none", grow: true, minWidth: "zero", children: [
                  /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", display: "block", variant: "inherit", weight: current ? "semibold" : "medium", truncate: true, children: item.name }),
                  item.headline != null ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", display: "block", variant: "small", tone: "muted", truncate: true, children: item.headline }) : null
                ] }),
                item.grade,
                item.decision === "yes" ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _badge.Badge, { as: "span", variant: "secondary", size: "micro-compact", gap: "xs", weight: "semibold", shrink: true, children: [
                  /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.Check, size: "xs" }),
                  labels.yes
                ] }) : item.decision === "no" ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _badge.Badge, { as: "span", variant: "outline", size: "micro-compact", gap: "xs", weight: "semibold", shrink: true, children: [
                  /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.X, size: "xs" }),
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
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "candidate-shortlist-review-summary", gap: "lg", ...props, children: [
    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "xs", children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { level: 2, as: `h${titleLevel}`, children: labels.title(yes.length + no.length) }),
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "muted", children: labels.description(yes.length, no.length) })
    ] }),
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _grid.Grid, { columns: 2, gap: "md", children: columns.map((column) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _card.Card, { padding: "md", "data-decision": column.key, children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "compact", children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { level: 4, as: columnTag, children: column.heading }),
      column.people.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _list.List, { spacing: "normal", children: column.people.map((person) => /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _list.ListItem, { children: [
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", display: "block", variant: "inherit", size: "sm", weight: "semibold", children: person.name }),
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", display: "block", variant: "small", tone: "muted", children: _nullishCoalesce(person.reason, () => ( labels.noReason)) })
      ] }, person.id)) }) : null
    ] }) }, column.key)) }),
    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "compact", wrap: true, children: [
      /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _button.Button, { type: "button", onClick: onBack, children: [
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ArrowLeft }),
        labels.back
      ] }),
      onReviewAgain ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _button.Button, { type: "button", variant: "outline", onClick: onReviewAgain, children: labels.reviewAgain }) : null
    ] })
  ] });
}










exports.SHORTLIST_SWIPE_DISTANCE = SHORTLIST_SWIPE_DISTANCE; exports.CandidateShortlistReviewActions = CandidateShortlistReviewActions; exports.candidateShortlistReviewLabels = candidateShortlistReviewLabels; exports.CandidateShortlistReview = CandidateShortlistReview; exports.candidateShortlistQueueLabels = candidateShortlistQueueLabels; exports.CandidateShortlistQueue = CandidateShortlistQueue; exports.candidateShortlistReviewSummaryLabels = candidateShortlistReviewSummaryLabels; exports.CandidateShortlistReviewSummary = CandidateShortlistReviewSummary;
