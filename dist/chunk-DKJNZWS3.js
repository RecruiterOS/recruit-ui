// src/recruit/candidate-shortlist-card.tsx
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Card } from "@epicbagel/saas-kit/primitives/card";
import { EmptyState } from "@epicbagel/saas-kit/primitives/empty-state";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { PersonAvatar } from "@epicbagel/saas-kit/primitives/person-avatar";
import { Progress } from "@epicbagel/saas-kit/primitives/progress";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { ArrowRight, UsersRound } from "lucide-react";
import { useId } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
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
  people: peopleCount,
  grade: (count, grade) => `${count} ${grade}`,
  gradeSpoken: (count, grade) => `${count} graded ${grade}`,
  names: joinNames,
  progress: ({ total, yes, no, decided }) => {
    if (decided === 0) return "None decided yet";
    const where = decided === total ? `All ${total} decided` : `${decided} of ${total} decided`;
    return `${where}: ${yes} yes, ${no} no`;
  },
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
  grades = [],
  decisions,
  onReview,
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
  const counted = grades.filter((entry) => entry.count > 0);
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
              isEmpty ? null : /* @__PURE__ */ jsxs(Text, { variant: "small", tone: "muted", "data-slot": "candidate-shortlist-card-counts", children: [
                labels.people(people.length),
                counted.map((entry) => /* @__PURE__ */ jsxs("span", { children: [
                  " \xB7 ",
                  /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: labels.grade(entry.count, entry.grade) }),
                  /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels.gradeSpoken(entry.count, entry.grade) })
                ] }, entry.grade))
              ] }),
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
          ) : /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "compact", align: "center", wrap: true, children: [
              /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "none", overlap: "sm", "aria-hidden": "true", "data-slot": "candidate-shortlist-card-avatars", children: [
                shown.map((person) => /* @__PURE__ */ jsx(
                  PersonAvatar,
                  {
                    name: person.name,
                    photoUrl: person.photoUrl,
                    size: 36,
                    className: "ring-2 ring-card",
                    fallbackClassName: "text-xs",
                    decorative: true
                  },
                  person.id
                )),
                more > 0 ? /* @__PURE__ */ jsxs(
                  Text,
                  {
                    as: "span",
                    variant: "small",
                    weight: "medium",
                    className: "relative inline-flex size-9 items-center justify-center rounded-full bg-muted ring-2 ring-card",
                    children: [
                      "+",
                      more
                    ]
                  }
                ) : null
              ] }),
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
              /* @__PURE__ */ jsx(Text, { variant: "small", tone: "muted", children: labels.progress(progress) })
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
