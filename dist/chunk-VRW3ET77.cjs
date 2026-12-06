"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/recruit/candidate-shortlist-card.tsx
var _avatar = require('@epicbagel/saas-kit/primitives/avatar');
var _badge = require('@epicbagel/saas-kit/primitives/badge');
var _button = require('@epicbagel/saas-kit/primitives/button');
var _card = require('@epicbagel/saas-kit/primitives/card');
var _emptystate = require('@epicbagel/saas-kit/primitives/empty-state');
var _flexitem = require('@epicbagel/saas-kit/primitives/flex-item');
var _heading = require('@epicbagel/saas-kit/primitives/heading');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _personavatar = require('@epicbagel/saas-kit/primitives/person-avatar');
var _progress = require('@epicbagel/saas-kit/primitives/progress');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
function candidateShortlistProgress(total, yes = 0, no = 0) {
  const people = Math.max(0, Math.floor(total));
  const yesCount = Math.min(Math.max(0, Math.floor(yes)), people);
  const noCount = Math.min(Math.max(0, Math.floor(no)), people - yesCount);
  const decided = yesCount + noCount;
  return { total: people, yes: yesCount, no: noCount, decided, left: people - decided };
}
function peopleCount(count) {
  return `${count} ${count === 1 ? "person" : "people"}`;
}
function joinNames(names, more) {
  const all = more > 0 ? [...names, `${more} more`] : [...names];
  if (all.length <= 1) return all.join("");
  return `${all.slice(0, -1).join(", ")} and ${all[all.length - 1]}`;
}
var candidateShortlistCardLabels = {
  names: joinNames,
  progress: ({ total, decided }) => {
    if (decided === 0) return "None decided yet";
    return decided === total ? `All ${total} decided` : `${decided} of ${total} decided`;
  },
  yes: (count) => `${count} yes`,
  no: (count) => `${count} no`,
  faces: "People in this shortlist",
  selectPerson: (name) => `Review ${name}`,
  others: (count) => `Review all, ${count} more`,
  progressBar: "Decided",
  review: (total) => `Review ${peopleCount(total)}`,
  continue: (left) => `Continue review (${left} left)`,
  open: "Open shortlist"
};
function candidateShortlistReviewLabel(progress, labels = candidateShortlistCardLabels) {
  if (progress.decided === 0) return labels.review(progress.total);
  return progress.left > 0 ? labels.continue(progress.left) : labels.open;
}
function CandidateShortlistCard({
  title,
  eyebrow,
  description,
  status,
  people,
  decisions,
  onReview,
  onSelectPerson,
  reviewLabel,
  reviewRef,
  footer,
  empty = { title: "No candidates shortlisted yet" },
  maxAvatars = 6,
  titleLevel = 2,
  labels: labelOverrides,
  ...props
}) {
  const titleId = _react.useId.call(void 0, );
  const labels = { ...candidateShortlistCardLabels, ...labelOverrides };
  const progress = candidateShortlistProgress(people.length, _optionalChain([decisions, 'optionalAccess', _ => _.yes]), _optionalChain([decisions, 'optionalAccess', _2 => _2.no]));
  const shown = people.slice(0, Math.max(1, maxAvatars));
  const more = people.length - shown.length;
  const firstNames = shown.map((person) => _optionalChain([person, 'access', _3 => _3.firstName, 'optionalAccess', _4 => _4.trim, 'call', _5 => _5()]) || person.name.trim().split(/\s+/)[0] || person.name);
  const percent = progress.total > 0 ? Math.round(progress.decided / progress.total * 100) : 0;
  const isEmpty = people.length === 0;
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _stack.Stack,
    {
      as: "section",
      "data-slot": "candidate-shortlist-card",
      "aria-labelledby": titleId,
      gap: "md",
      width: "full",
      ...props,
      children: [
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _card.Card, { padding: "responsive", width: "full", children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "md", children: [
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "md", align: "start", justify: "between", children: [
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "xs", minWidth: "zero", children: [
              eyebrow ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "eyebrow", children: eyebrow }) : null,
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { id: titleId, level: 2, as: `h${titleLevel}`, children: title }),
              description ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "muted", children: description }) : null
            ] }),
            status != null && status !== false ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _flexitem.FlexItem, { shrink: false, children: status }) : null
          ] }),
          isEmpty ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _emptystate.EmptyState,
            {
              variant: "empty",
              size: "inline",
              icon: _lucidereact.UsersRound,
              title: empty.title,
              description: _nullishCoalesce(empty.description, () => ( ""))
            }
          ) : /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "compact", align: "center", wrap: true, children: [
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
                _stack.Stack,
                {
                  direction: "horizontal",
                  gap: "none",
                  overlap: "sm",
                  "aria-hidden": onSelectPerson ? void 0 : "true",
                  role: onSelectPerson ? "group" : void 0,
                  "aria-label": onSelectPerson ? labels.faces : void 0,
                  "data-slot": "candidate-shortlist-card-avatars",
                  children: [
                    shown.map((person) => {
                      const face = /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _avatar.Avatar, { size: "sm", border: true, surface: "muted", children: [
                        person.photoUrl ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _avatar.AvatarImage, { src: person.photoUrl, alt: "" }) : null,
                        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _avatar.AvatarFallback, { children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", size: "xs", weight: "medium", children: _personavatar.initials.call(void 0, person.name) }) })
                      ] });
                      return onSelectPerson ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                        _button.Button,
                        {
                          type: "button",
                          variant: "ghost",
                          size: "bare",
                          shape: "circle",
                          position: "relative",
                          "aria-label": labels.selectPerson(person.name),
                          title: person.name,
                          onClick: () => onSelectPerson(person.id),
                          children: face
                        },
                        person.id
                      ) : /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _react.Fragment, { children: face }, person.id);
                    }),
                    more > 0 ? (() => {
                      const face = /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _avatar.Avatar, { size: "sm", border: true, surface: "muted", children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _avatar.AvatarFallback, { children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "span", variant: "inherit", size: "xs", weight: "medium", children: [
                        "+",
                        more
                      ] }) }) });
                      return onSelectPerson && onReview ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                        _button.Button,
                        {
                          type: "button",
                          variant: "ghost",
                          size: "bare",
                          shape: "circle",
                          position: "relative",
                          "aria-label": labels.others(more),
                          title: labels.others(more),
                          onClick: onReview,
                          children: face
                        }
                      ) : face;
                    })() : null
                  ]
                }
              ),
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "small", tone: "muted", minWidth: "zero", children: labels.names(firstNames, more) })
            ] }),
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "xs", "data-slot": "candidate-shortlist-card-progress", children: [
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                _progress.Progress,
                {
                  value: percent,
                  className: "h-1",
                  "aria-label": labels.progressBar,
                  "aria-valuenow": percent,
                  "aria-valuetext": labels.progress(progress)
                }
              ),
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", justify: "between", wrap: true, children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { variant: "small", tone: "muted", children: labels.progress(progress) }),
                progress.decided > 0 ? (
                  // The queue's own Yes and No badges, the count in the words a screen reader says.
                  /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "xs", align: "center", "data-slot": "candidate-shortlist-card-decisions", children: [
                    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _badge.Badge, { as: "span", variant: "secondary", size: "micro-compact", gap: "xs", weight: "semibold", shrink: true, children: [
                      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.Check, size: "xs" }),
                      labels.yes(progress.yes)
                    ] }),
                    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _badge.Badge, { as: "span", variant: "outline", size: "micro-compact", gap: "xs", weight: "semibold", shrink: true, children: [
                      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.X, size: "xs" }),
                      labels.no(progress.no)
                    ] })
                  ] })
                ) : null
              ] })
            ] }),
            onReview ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { direction: "horizontal", children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _button.Button, { ref: reviewRef, type: "button", onClick: onReview, children: [
              _nullishCoalesce(reviewLabel, () => ( candidateShortlistReviewLabel(progress, labels))),
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ArrowRight })
            ] }) }) : null
          ] })
        ] }) }),
        isEmpty ? null : footer
      ]
    }
  );
}






exports.candidateShortlistProgress = candidateShortlistProgress; exports.candidateShortlistCardLabels = candidateShortlistCardLabels; exports.candidateShortlistReviewLabel = candidateShortlistReviewLabel; exports.CandidateShortlistCard = CandidateShortlistCard;
