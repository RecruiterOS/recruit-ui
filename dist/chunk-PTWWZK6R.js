import {
  COARSE_POINTER_TOUCH_TARGET
} from "./chunk-YKEE5RQG.js";
import {
  useLatestCall
} from "./chunk-WMD6M2IP.js";

// src/recruit/record-task-list.tsx
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Checkbox } from "@epicbagel/saas-kit/primitives/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@epicbagel/saas-kit/primitives/dropdown-menu";
import { EmptyState } from "@epicbagel/saas-kit/primitives/empty-state";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { SectionHeader } from "@epicbagel/saas-kit/primitives/section-header";
import { Skeleton } from "@epicbagel/saas-kit/primitives/skeleton";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { AlarmClock, CalendarClock, ListChecks, Loader2, UserRound } from "lucide-react";
import { useId } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var recordTaskSnoozeOptions = [
  { id: "later-today", label: "Later today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "next-week", label: "Next week" }
];
var LABELS = {
  doneName: (title) => `Done: ${title}`,
  snoozeName: (title) => `Snooze ${title}`,
  openName: (title) => `Open ${title}`,
  due: (when) => /* @__PURE__ */ jsxs(Fragment, { children: [
    "Due ",
    when
  ] }),
  overdue: "Overdue",
  assignee: "For",
  snoozedUntil: (when) => /* @__PURE__ */ jsxs(Fragment, { children: [
    "Snoozed until ",
    when
  ] }),
  failed: "That didn't save. Try again."
};
function shown(node) {
  return node != null && node !== false && node !== "";
}
function RecordTaskRow({
  task,
  onToggleDone,
  onSnooze,
  snoozeOptions,
  onOpen,
  text
}) {
  const toggle = useLatestCall(onToggleDone && ((done2) => onToggleDone(task, done2)));
  const snooze = useLatestCall(onSnooze && ((option) => onSnooze(task, option)));
  const busy = toggle.pendingArgs !== null || snooze.pendingArgs !== null;
  const failure = snooze.failure ?? toggle.failure;
  const done = toggle.pendingArgs ? toggle.pendingArgs[0] : task.status === "done";
  const Due = task.dueDateTime ? "time" : "span";
  const meta = [
    shown(task.due) ? /* @__PURE__ */ jsxs(
      Stack,
      {
        as: "span",
        direction: "horizontal",
        gap: "xs",
        align: "center",
        tone: task.overdue && !done ? "destructive" : "inherit",
        children: [
          /* @__PURE__ */ jsx(Icon, { icon: CalendarClock, size: "xs" }),
          /* @__PURE__ */ jsxs("span", { children: [
            task.overdue && !done ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: `${text.overdue}: ` }) : null,
            text.due(/* @__PURE__ */ jsx(Due, { ...task.dueDateTime ? { dateTime: task.dueDateTime } : {}, children: task.due }))
          ] })
        ]
      },
      "due"
    ) : null,
    shown(task.assignee) ? /* @__PURE__ */ jsxs(Stack, { as: "span", direction: "horizontal", gap: "xs", align: "center", children: [
      /* @__PURE__ */ jsx(Icon, { icon: UserRound, size: "xs" }),
      /* @__PURE__ */ jsxs("span", { children: [
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: `${text.assignee} ` }),
        task.assignee
      ] })
    ] }, "assignee") : null,
    shown(task.snoozedUntil) && !done ? /* @__PURE__ */ jsxs(Stack, { as: "span", direction: "horizontal", gap: "xs", align: "center", children: [
      /* @__PURE__ */ jsx(Icon, { icon: AlarmClock, size: "xs" }),
      /* @__PURE__ */ jsx("span", { children: text.snoozedUntil(task.snoozedUntil) })
    ] }, "snoozed") : null,
    shown(task.scope) ? /* @__PURE__ */ jsx(Badge, { as: "span", variant: "outline", size: "micro", weight: "normal", children: task.scope }, "scope") : null
  ].filter((part) => part !== null);
  return /* @__PURE__ */ jsxs(
    Stack,
    {
      as: "li",
      "data-slot": "record-task",
      "data-status": done ? "done" : "open",
      "data-overdue": task.overdue && !done || void 0,
      "aria-busy": busy || void 0,
      direction: "horizontal",
      gap: "sm",
      align: "start",
      paddingY: "sm",
      children: [
        onToggleDone ? (
          // The label is the checkbox's tap area: 44px on a touchscreen, the box itself drawn small.
          /* @__PURE__ */ jsx("label", { className: `inline-flex shrink-0 items-center justify-center pt-0.5 ${COARSE_POINTER_TOUCH_TARGET}`, children: /* @__PURE__ */ jsx(
            Checkbox,
            {
              shape: "circle",
              checked: done,
              disabled: busy,
              "aria-label": text.doneName(task.title),
              onCheckedChange: (checked) => toggle.run(checked === true)
            }
          ) })
        ) : null,
        /* @__PURE__ */ jsxs(FlexItem, { grow: true, minWidth: "zero", children: [
          onOpen ? /* @__PURE__ */ jsx(
            Button,
            {
              type: "button",
              variant: "link",
              size: "bare",
              align: "start",
              textAlign: "start",
              "aria-label": text.openName(task.title),
              className: "max-w-full",
              onClick: () => onOpen(task),
              children: /* @__PURE__ */ jsx(
                Text,
                {
                  as: "span",
                  variant: "inherit",
                  size: "sm",
                  weight: "medium",
                  decoration: done ? "line-through" : "none",
                  tone: done ? "muted" : "inherit",
                  children: task.title
                }
              )
            }
          ) : /* @__PURE__ */ jsx(
            Text,
            {
              size: "sm",
              weight: "medium",
              decoration: done ? "line-through" : "none",
              tone: done ? "muted" : "inherit",
              children: task.title
            }
          ),
          shown(task.body) ? /* @__PURE__ */ jsx(Text, { size: "xs", tone: "muted", whitespace: "pre-wrap", lineClamp: 2, marginTop: "tight", children: task.body }) : null,
          meta.length > 0 ? /* @__PURE__ */ jsx(Stack, { direction: "horizontal", gap: "compact", align: "center", wrap: true, marginTop: "xs", textSize: "xs", tone: "muted", children: meta }) : null,
          failure ? /* @__PURE__ */ jsx(Text, { size: "xs", tone: "destructive", marginTop: "xs", role: "alert", children: typeof text.failed === "function" ? text.failed(failure.cause) : text.failed }) : null
        ] }),
        onSnooze && !done && snoozeOptions.length > 0 ? /* @__PURE__ */ jsxs(DropdownMenu, { children: [
          /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsx(
            Button,
            {
              type: "button",
              variant: "ghost",
              size: "icon-sm",
              shrink: true,
              disabled: busy,
              title: text.snoozeName(task.title),
              "aria-label": text.snoozeName(task.title),
              className: COARSE_POINTER_TOUCH_TARGET,
              children: /* @__PURE__ */ jsx(
                Icon,
                {
                  icon: snooze.pendingArgs ? Loader2 : AlarmClock,
                  size: "sm",
                  spin: snooze.pendingArgs !== null
                }
              )
            }
          ) }),
          /* @__PURE__ */ jsx(DropdownMenuContent, { align: "end", "data-slot": "record-task-snooze-menu", children: snoozeOptions.map((option) => /* @__PURE__ */ jsx(DropdownMenuItem, { onSelect: () => snooze.run(option.id), children: option.label }, option.id)) })
        ] }) : null
      ]
    }
  );
}
function RecordTaskList({
  tasks,
  title = "Tasks",
  loading = false,
  empty = { title: "No tasks yet" },
  action,
  onToggleDone,
  onSnooze,
  snoozeOptions = recordTaskSnoozeOptions,
  onOpen,
  border = "bottom",
  labels,
  ...props
}) {
  const text = { ...LABELS, ...labels };
  const titleId = useId();
  const count = tasks.length;
  return /* @__PURE__ */ jsxs(PanelSection, { "data-slot": "record-task-list", "aria-labelledby": titleId, border, ...props, children: [
    /* @__PURE__ */ jsx(
      SectionHeader,
      {
        id: titleId,
        label: title,
        count: !loading && count > 0 ? count : void 0,
        action
      }
    ),
    loading && count === 0 ? /* @__PURE__ */ jsx(Stack, { gap: "sm", children: /* @__PURE__ */ jsx(Skeleton, { preset: "row" }) }) : count === 0 ? /* @__PURE__ */ jsx(
      EmptyState,
      {
        variant: "empty",
        size: "inline",
        icon: ListChecks,
        title: empty.title,
        description: empty.description ?? ""
      }
    ) : /* @__PURE__ */ jsx(Stack, { as: "ul", gap: "none", divided: true, children: tasks.map((task) => /* @__PURE__ */ jsx(
      RecordTaskRow,
      {
        task,
        onToggleDone,
        onSnooze,
        snoozeOptions,
        onOpen,
        text
      },
      task.id
    )) })
  ] });
}

export {
  recordTaskSnoozeOptions,
  RecordTaskList
};
