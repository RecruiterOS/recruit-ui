// src/recruit/candidate-shortlist-card.tsx
import { Avatar, AvatarFallback, AvatarImage } from "@epicbagel/saas-kit/primitives/avatar";
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { EmptyState } from "@epicbagel/saas-kit/primitives/empty-state";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { initials } from "@epicbagel/saas-kit/primitives/person-avatar";
import { Progress } from "@epicbagel/saas-kit/primitives/progress";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { ArrowRight, Check, UsersRound, X } from "lucide-react";
import { Fragment, useId } from "react";
import { Fragment as Fragment2, jsx, jsxs } from "react/jsx-runtime";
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
  const titleId = useId();
  const labels = { ...candidateShortlistCardLabels, ...labelOverrides };
  const progress = candidateShortlistProgress(people.length, decisions?.yes, decisions?.no);
  const shown = people.slice(0, Math.max(1, maxAvatars));
  const more = people.length - shown.length;
  const firstNames = shown.map((person) => person.firstName?.trim() || person.name.trim().split(/\s+/)[0] || person.name);
  const percent = progress.total > 0 ? Math.round(progress.decided / progress.total * 100) : 0;
  const isEmpty = people.length === 0;
  return /* @__PURE__ */ jsxs(
    Stack,
    {
      as: "section",
      "data-slot": "candidate-shortlist-card",
      "aria-labelledby": titleId,
      gap: "md",
      width: "full",
      ...props,
      children: [
        /* @__PURE__ */ jsx(Card, { padding: "responsive", width: "full", children: /* @__PURE__ */ jsxs(Stack, { gap: "md", children: [
          /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "md", align: "start", justify: "between", children: [
            /* @__PURE__ */ jsxs(Stack, { gap: "xs", minWidth: "zero", children: [
              eyebrow ? /* @__PURE__ */ jsx(Text, { variant: "eyebrow", children: eyebrow }) : null,
              /* @__PURE__ */ jsx(Heading, { id: titleId, level: 2, as: `h${titleLevel}`, children: title }),
              description ? /* @__PURE__ */ jsx(Text, { variant: "muted", children: description }) : null
            ] }),
            status != null && status !== false ? /* @__PURE__ */ jsx(FlexItem, { shrink: false, children: status }) : null
          ] }),
          isEmpty ? /* @__PURE__ */ jsx(
            EmptyState,
            {
              variant: "empty",
              size: "inline",
              icon: UsersRound,
              title: empty.title,
              description: empty.description ?? ""
            }
          ) : /* @__PURE__ */ jsxs(Fragment2, { children: [
            /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "compact", align: "center", wrap: true, children: [
              /* @__PURE__ */ jsxs(
                Stack,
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
                      const face = /* @__PURE__ */ jsxs(Avatar, { size: "sm", border: true, surface: "muted", children: [
                        person.photoUrl ? /* @__PURE__ */ jsx(AvatarImage, { src: person.photoUrl, alt: "" }) : null,
                        /* @__PURE__ */ jsx(AvatarFallback, { children: /* @__PURE__ */ jsx(Text, { as: "span", variant: "inherit", size: "xs", weight: "medium", children: initials(person.name) }) })
                      ] });
                      return onSelectPerson ? /* @__PURE__ */ jsx(
                        Button,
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
                      ) : /* @__PURE__ */ jsx(Fragment, { children: face }, person.id);
                    }),
                    more > 0 ? (() => {
                      const face = /* @__PURE__ */ jsx(Avatar, { size: "sm", border: true, surface: "muted", children: /* @__PURE__ */ jsx(AvatarFallback, { children: /* @__PURE__ */ jsxs(Text, { as: "span", variant: "inherit", size: "xs", weight: "medium", children: [
                        "+",
                        more
                      ] }) }) });
                      return onSelectPerson && onReview ? /* @__PURE__ */ jsx(
                        Button,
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
              /* @__PURE__ */ jsx(Text, { variant: "small", tone: "muted", minWidth: "zero", children: labels.names(firstNames, more) })
            ] }),
            /* @__PURE__ */ jsxs(Stack, { gap: "xs", "data-slot": "candidate-shortlist-card-progress", children: [
              /* @__PURE__ */ jsx(
                Progress,
                {
                  value: percent,
                  className: "h-1",
                  "aria-label": labels.progressBar,
                  "aria-valuenow": percent,
                  "aria-valuetext": labels.progress(progress)
                }
              ),
              /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "sm", align: "center", justify: "between", wrap: true, children: [
                /* @__PURE__ */ jsx(Text, { variant: "small", tone: "muted", children: labels.progress(progress) }),
                progress.decided > 0 ? (
                  // The queue's own Yes and No badges, the count in the words a screen reader says.
                  /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "xs", align: "center", "data-slot": "candidate-shortlist-card-decisions", children: [
                    /* @__PURE__ */ jsxs(Badge, { as: "span", variant: "secondary", size: "micro-compact", gap: "xs", weight: "semibold", shrink: true, children: [
                      /* @__PURE__ */ jsx(Icon, { icon: Check, size: "xs" }),
                      labels.yes(progress.yes)
                    ] }),
                    /* @__PURE__ */ jsxs(Badge, { as: "span", variant: "outline", size: "micro-compact", gap: "xs", weight: "semibold", shrink: true, children: [
                      /* @__PURE__ */ jsx(Icon, { icon: X, size: "xs" }),
                      labels.no(progress.no)
                    ] })
                  ] })
                ) : null
              ] })
            ] }),
            onReview ? /* @__PURE__ */ jsx(Stack, { direction: "horizontal", children: /* @__PURE__ */ jsxs(Button, { ref: reviewRef, type: "button", onClick: onReview, children: [
              reviewLabel ?? candidateShortlistReviewLabel(progress, labels),
              /* @__PURE__ */ jsx(Icon, { icon: ArrowRight })
            ] }) }) : null
          ] })
        ] }) }),
        isEmpty ? null : footer
      ]
    }
  );
}

export {
  candidateShortlistProgress,
  candidateShortlistCardLabels,
  candidateShortlistReviewLabel,
  CandidateShortlistCard
};
