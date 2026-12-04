"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/recruit/candidate-shortlist-review.tsx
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
var _separator = require('@epicbagel/saas-kit/primitives/separator');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _usemobile = require('@epicbagel/saas-kit/hooks/use-mobile');
var _lucidereact = require('lucide-react');




var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
var useBrowserLayoutEffect = typeof window === "undefined" ? _react.useEffect : _react.useLayoutEffect;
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
  const isMobile = _usemobile.useIsMobile.call(void 0, );
  const detailRef = _react.useRef.call(void 0, null);
  const shownKey = _react.useRef.call(void 0, detailKey);
  const percent = progress.total > 0 ? Math.round(progress.decided / progress.total * 100) : 0;
  const progressText = labels.progress(progress);
  useBrowserLayoutEffect(() => {
    if (autoFocus) _optionalChain([detailRef, 'access', _ => _.current, 'optionalAccess', _2 => _2.focus, 'call', _3 => _3({ preventScroll: true })]);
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
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _stack.Stack,
    {
      "data-slot": "candidate-shortlist-review",
      gap: "none",
      height: "full",
      minHeight: "zero",
      overflow: "hidden",
      ...props,
      children: [
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
          _stack.Stack,
          {
            "data-slot": "candidate-shortlist-review-header",
            direction: "horizontal",
            gap: "compact",
            align: "center",
            border: "bottom",
            paddingX: "md",
            paddingY: "sm",
            children: [
              isMobile ? (
                // The arrow alone, so the title keeps its room; the words still name it.
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _button.Button, { type: "button", variant: "outline", size: "icon", shrink: true, onClick: onBack, "aria-label": labels.back, title: labels.back, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ArrowLeft }) })
              ) : /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _button.Button, { type: "button", variant: "outline", size: "sm", shrink: true, onClick: onBack, children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ArrowLeft }),
                labels.back
              ] }),
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _flexitem.FlexItem, { grow: true, minWidth: "zero", children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { level: 3, as: `h${titleLevel}`, truncate: true, children: title }),
                isMobile ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "small", tone: "muted", truncate: true, children: progressText }) : subtitle != null && subtitle !== false ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "small", tone: "muted", truncate: true, children: subtitle }) : null
              ] }),
              isMobile ? null : /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", shrink: false, "data-slot": "candidate-shortlist-review-progress", children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "small", tone: "muted", whitespace: "nowrap", children: progressText }),
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _flexitem.FlexItem, { basis: "sm", shrink: false, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                  _progress.Progress,
                  {
                    value: percent,
                    className: "h-1",
                    "aria-label": labels.progressBar,
                    "aria-valuenow": percent,
                    "aria-valuetext": progressText
                  }
                ) })
              ] }),
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "xs", shrink: false, children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _button.Button, { type: "button", variant: "outline", size: "icon", "aria-label": labels.previous, title: labels.previous, disabled: !onPrevious, onClick: onPrevious, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ChevronLeft }) }),
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _button.Button, { type: "button", variant: "outline", size: "icon", "aria-label": labels.next, title: labels.next, disabled: !onNext, onClick: onNext, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ChevronRight }) })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "none", grow: true, minHeight: "zero", children: [
          list != null && list !== false && !isMobile ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _flexitem.FlexItem, { "data-slot": "candidate-shortlist-review-list", basis: "lg", shrink: false, overflow: "y-auto", children: list }),
            /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _separator.Separator, { orientation: "vertical" })
          ] }) : null,
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _flexitem.FlexItem,
            {
              ref: detailRef,
              "data-slot": "candidate-shortlist-review-detail",
              role: "region",
              "aria-label": detailLabel,
              tabIndex: -1,
              className: "outline-none",
              grow: true,
              minWidth: "zero",
              overflow: "y-auto",
              children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _inset.Inset, { space: "md", children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _grid.Grid, { columns: 1, gap: "md", maxWidth: "xl", centered: true, children: [
                alert,
                children,
                footer
              ] }) })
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
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _inset.Inset, { as: "nav", space: "xs", "data-slot": "candidate-shortlist-queue", "aria-label": labels.list, ...props, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _list.List, { spacing: "tight", children: items.map((item) => {
    const current = item.id === selectedId;
    return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _list.ListItem, { children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _interactivecard.InteractiveCard,
      {
        "data-slot": "candidate-shortlist-queue-item",
        selected: current,
        onClick: () => onSelect(item.id),
        padding: "row",
        radius: "lg",
        borderWidth: "thin",
        display: "block",
        textSize: "sm",
        children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "span", direction: "horizontal", gap: "compact", align: "center", children: [
          item.avatar,
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "span", gap: "none", grow: true, minWidth: "zero", children: [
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








exports.candidateShortlistReviewLabels = candidateShortlistReviewLabels; exports.CandidateShortlistReview = CandidateShortlistReview; exports.candidateShortlistQueueLabels = candidateShortlistQueueLabels; exports.CandidateShortlistQueue = CandidateShortlistQueue; exports.candidateShortlistReviewSummaryLabels = candidateShortlistReviewSummaryLabels; exports.CandidateShortlistReviewSummary = CandidateShortlistReviewSummary;
