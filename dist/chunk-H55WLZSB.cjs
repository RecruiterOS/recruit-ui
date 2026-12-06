"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/recruit/automation-status-list.tsx
var _emptystate = require('@epicbagel/saas-kit/primitives/empty-state');
var _flexitem = require('@epicbagel/saas-kit/primitives/flex-item');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _panelsection = require('@epicbagel/saas-kit/primitives/panel-section');
var _sectionheader = require('@epicbagel/saas-kit/primitives/section-header');
var _skeleton = require('@epicbagel/saas-kit/primitives/skeleton');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _statusbadge = require('@epicbagel/saas-kit/primitives/status-badge');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
var LABELS = {
  installed: "Installed",
  notInstalled: "Not installed",
  lastRun: "Last ran",
  status: { succeeded: "Succeeded", failed: "Failed", running: "Running", never: "Never run" },
  lastLog: "Last log line"
};
var RUN_GLYPHS = {
  succeeded: _lucidereact.CircleCheck,
  failed: _lucidereact.CircleX,
  running: _lucidereact.LoaderCircle,
  never: _lucidereact.CircleDashed
};
var RUN_TONES = {
  succeeded: "success",
  failed: "destructive",
  running: "info",
  never: "muted"
};
function shown(node) {
  return node != null && node !== false && node !== "";
}
function AutomationStatusList({
  items,
  title = "Automations",
  loading = false,
  error,
  empty = { title: "No automations yet" },
  action,
  border = "bottom",
  labels,
  ...props
}) {
  const titleId = _react.useId.call(void 0, );
  const text = { ...LABELS, ...labels, status: { ...LABELS.status, ..._optionalChain([labels, 'optionalAccess', _ => _.status]) } };
  const count = items.length;
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _panelsection.PanelSection, { "data-slot": "automation-status-list", "aria-labelledby": titleId, border, ...props, children: [
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _sectionheader.SectionHeader,
      {
        id: titleId,
        label: title,
        count: !loading && !shown(error) && count > 0 ? count : void 0,
        action
      }
    ),
    loading && count === 0 ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "sm", children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _skeleton.Skeleton, { preset: "row" }),
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _skeleton.Skeleton, { preset: "row" })
    ] }) : shown(error) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", tone: "destructive", role: "alert", children: error }) : count === 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _emptystate.EmptyState,
      {
        variant: "empty",
        size: "inline",
        icon: _lucidereact.Workflow,
        title: empty.title,
        description: _nullishCoalesce(empty.description, () => ( ""))
      }
    ) : /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as: "ul", gap: "none", divided: true, children: items.map((item) => {
      const status = _nullishCoalesce(item.lastRunStatus, () => ( (shown(item.lastRunAt) ? "succeeded" : "never")));
      return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
        _stack.Stack,
        {
          as: "li",
          "data-slot": "automation-status",
          "data-installed": item.installed,
          "data-run-status": status,
          direction: "horizontal",
          gap: "sm",
          align: "start",
          paddingY: "compact",
          children: [
            /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _flexitem.FlexItem, { grow: true, minWidth: "zero", children: [
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", wrap: true, children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", size: "sm", weight: "medium", children: item.name }),
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _statusbadge.StatusBadge, { tone: item.installed ? "success" : "neutral", children: item.installed ? text.installed : text.notInstalled })
              ] }),
              shown(item.description) || shown(item.schedule) ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { size: "xs", tone: "muted", marginTop: "tight", children: [
                item.description,
                shown(item.description) && shown(item.schedule) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: " \xB7 " }) : null,
                item.schedule
              ] }) : null,
              /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
                _stack.Stack,
                {
                  direction: "horizontal",
                  gap: "xs",
                  align: "center",
                  marginTop: "xs",
                  textSize: "xs",
                  tone: "muted",
                  "data-slot": "automation-last-run",
                  children: [
                    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: RUN_GLYPHS[status], size: "xs", tone: RUN_TONES[status], spin: status === "running" }),
                    shown(item.lastRunAt) ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, "span", { children: [
                      text.lastRun,
                      " ",
                      item.lastRunAt,
                      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: " \xB7 " }),
                      text.status[status]
                    ] }) : /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { children: text.status[status] })
                  ]
                }
              ),
              item.lastLog ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
                _text.Text,
                {
                  as: "p",
                  size: "xs",
                  tone: "muted",
                  font: "mono",
                  truncate: true,
                  marginTop: "xs",
                  title: item.lastLog,
                  "data-slot": "automation-last-log",
                  children: [
                    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { className: "sr-only", children: `${text.lastLog}: ` }),
                    item.lastLog
                  ]
                }
              ) : null
            ] }),
            shown(item.action) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { direction: "horizontal", align: "center", shrink: false, children: item.action }) : null
          ]
        },
        item.id
      );
    }) })
  ] });
}



exports.AutomationStatusList = AutomationStatusList;
