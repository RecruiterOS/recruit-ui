"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } }

var _chunkD5BXTRVNcjs = require('./chunk-D5BXTRVN.cjs');


var _chunkX6GX3U3Xcjs = require('./chunk-X6GX3U3X.cjs');

// src/recruit/record-task-list.tsx
var _badge = require('@epicbagel/saas-kit/primitives/badge');
var _button = require('@epicbagel/saas-kit/primitives/button');
var _checkbox = require('@epicbagel/saas-kit/primitives/checkbox');





var _dropdownmenu = require('@epicbagel/saas-kit/primitives/dropdown-menu');
var _emptystate = require('@epicbagel/saas-kit/primitives/empty-state');
var _flexitem = require('@epicbagel/saas-kit/primitives/flex-item');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _panelsection = require('@epicbagel/saas-kit/primitives/panel-section');
var _sectionheader = require('@epicbagel/saas-kit/primitives/section-header');
var _skeleton = require('@epicbagel/saas-kit/primitives/skeleton');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
var recordTaskSnoozeOptions = [
  { id: "later-today", label: "Later today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "next-week", label: "Next week" }
];
var LABELS = {
  doneName: (title) => `Done: ${title}`,
  snoozeName: (title) => `Snooze ${title}`,
  openName: (title) => `Open ${title}`,
  due: (when) => /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
    "Due ",
    when
  ] }),
  overdue: "Overdue",
  assignee: "For",
  snoozedUntil: (when) => /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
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
  const toggle = _chunkX6GX3U3Xcjs.useLatestCall.call(void 0, onToggleDone && ((done2) => onToggleDone(task, done2)));
  const snooze = _chunkX6GX3U3Xcjs.useLatestCall.call(void 0, onSnooze && ((option) => onSnooze(task, option)));
  const busy = toggle.pendingArgs !== null || snooze.pendingArgs !== null;
  const failure = _nullishCoalesce(snooze.failure, () => ( toggle.failure));
  const done = toggle.pendingArgs ? toggle.pendingArgs[0] : task.status === "done";
  const Due = task.dueDateTime ? "time" : "span";
  const meta = [
    shown(task.due) ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
      _stack.Stack,
      {
        as: "span",
        direction: "horizontal",
        gap: "xs",
        align: "center",
        tone: task.overdue && !done ? "destructive" : "inherit",
        children: [
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.CalendarClock, size: "xs" }),
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, "span", { children: [
            task.overdue && !done ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: "sr-only", children: `${text.overdue}: ` }) : null,
            text.due(/* @__PURE__ */ _jsxruntime.jsx.call(void 0, Due, { ...task.dueDateTime ? { dateTime: task.dueDateTime } : {}, children: task.due }))
          ] })
        ]
      },
      "due"
    ) : null,
    shown(task.assignee) ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "span", direction: "horizontal", gap: "xs", align: "center", children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.UserRound, size: "xs" }),
      /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, "span", { children: [
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: "sr-only", children: `${text.assignee} ` }),
        task.assignee
      ] })
    ] }, "assignee") : null,
    shown(task.snoozedUntil) && !done ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "span", direction: "horizontal", gap: "xs", align: "center", children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.AlarmClock, size: "xs" }),
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { children: text.snoozedUntil(task.snoozedUntil) })
    ] }, "snoozed") : null,
    shown(task.scope) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _badge.Badge, { as: "span", variant: "outline", size: "micro", weight: "normal", children: task.scope }, "scope") : null
  ].filter((part) => part !== null);
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _stack.Stack,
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
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "label", { className: `inline-flex shrink-0 items-center justify-center pt-0.5 ${_chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET}`, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _checkbox.Checkbox,
            {
              shape: "circle",
              checked: done,
              disabled: busy,
              "aria-label": text.doneName(task.title),
              onCheckedChange: (checked) => toggle.run(checked === true)
            }
          ) })
        ) : null,
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _flexitem.FlexItem, { grow: true, minWidth: "zero", children: [
          onOpen ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _button.Button,
            {
              type: "button",
              variant: "link",
              size: "bare",
              align: "start",
              textAlign: "start",
              "aria-label": text.openName(task.title),
              className: "max-w-full",
              onClick: () => onOpen(task),
              children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                _text.Text,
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
          ) : /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _text.Text,
            {
              size: "sm",
              weight: "medium",
              decoration: done ? "line-through" : "none",
              tone: done ? "muted" : "inherit",
              children: task.title
            }
          ),
          shown(task.body) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "xs", tone: "muted", whitespace: "pre-wrap", lineClamp: 2, marginTop: "tight", children: task.body }) : null,
          meta.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { direction: "horizontal", gap: "compact", align: "center", wrap: true, marginTop: "xs", textSize: "xs", tone: "muted", children: meta }) : null,
          failure ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "xs", tone: "destructive", marginTop: "xs", role: "alert", children: typeof text.failed === "function" ? text.failed(failure.cause) : text.failed }) : null
        ] }),
        onSnooze && !done && snoozeOptions.length > 0 ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _dropdownmenu.DropdownMenu, { children: [
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _dropdownmenu.DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _button.Button,
            {
              type: "button",
              variant: "ghost",
              size: "icon-sm",
              shrink: true,
              disabled: busy,
              title: text.snoozeName(task.title),
              "aria-label": text.snoozeName(task.title),
              className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
              children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
                _icon.Icon,
                {
                  icon: snooze.pendingArgs ? _lucidereact.Loader2 : _lucidereact.AlarmClock,
                  size: "sm",
                  spin: snooze.pendingArgs !== null
                }
              )
            }
          ) }),
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _dropdownmenu.DropdownMenuContent, { align: "end", "data-slot": "record-task-snooze-menu", children: snoozeOptions.map((option) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _dropdownmenu.DropdownMenuItem, { onSelect: () => snooze.run(option.id), children: option.label }, option.id)) })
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
  const titleId = _react.useId.call(void 0, );
  const count = tasks.length;
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _panelsection.PanelSection, { "data-slot": "record-task-list", "aria-labelledby": titleId, border, ...props, children: [
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _sectionheader.SectionHeader,
      {
        id: titleId,
        label: title,
        count: !loading && count > 0 ? count : void 0,
        action
      }
    ),
    loading && count === 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { gap: "sm", children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _skeleton.Skeleton, { preset: "row" }) }) : count === 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _emptystate.EmptyState,
      {
        variant: "empty",
        size: "inline",
        icon: _lucidereact.ListChecks,
        title: empty.title,
        description: _nullishCoalesce(empty.description, () => ( ""))
      }
    ) : /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as: "ul", gap: "none", divided: true, children: tasks.map((task) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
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




exports.recordTaskSnoozeOptions = recordTaskSnoozeOptions; exports.RecordTaskList = RecordTaskList;
