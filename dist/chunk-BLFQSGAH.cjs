"use strict";Object.defineProperty(exports, "__esModule", {value: true});

var _chunkD5BXTRVNcjs = require('./chunk-D5BXTRVN.cjs');


var _chunkX6GX3U3Xcjs = require('./chunk-X6GX3U3X.cjs');

// src/recruit/record-activity-actions.tsx
var _button = require('@epicbagel/saas-kit/primitives/button');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _jsxruntime = require('react/jsx-runtime');
var UNDO_LABELS = {
  undo: "Undo",
  undoName: (subject) => `Undo: ${subject}`,
  failed: "That didn't undo. Try again."
};
function RecordActivityUndo({ onUndo, subject, labels, ...props }) {
  const text = { ...UNDO_LABELS, ...labels };
  const { pendingArgs, failure, run } = _chunkX6GX3U3Xcjs.useLatestCall.call(void 0, onUndo);
  const undoing = pendingArgs !== null;
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "record-activity-undo", direction: "horizontal", gap: "sm", align: "center", wrap: true, ...props, children: [
    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
      _button.Button,
      {
        type: "button",
        variant: "link-muted",
        size: "bare",
        disabled: undoing,
        "aria-label": text.undoName(subject),
        className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
        onClick: (event) => {
          event.stopPropagation();
          run();
        },
        children: [
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: undoing ? _lucidereact.Loader2 : _lucidereact.Undo2, size: "xs", spin: undoing }),
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", size: "xs", children: text.undo })
        ]
      }
    ),
    failure ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", size: "xs", tone: "destructive", role: "alert", children: typeof text.failed === "function" ? text.failed(failure.cause) : text.failed }) : null
  ] });
}
function QuickActionButton({ action }) {
  const { pendingArgs, run } = _chunkX6GX3U3Xcjs.useLatestCall.call(void 0, action.onSelect);
  const pending = pendingArgs !== null;
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _button.Button,
    {
      type: "button",
      variant: "outline",
      size: "sm",
      "data-action": action.id,
      disabled: action.disabled || pending,
      "aria-busy": pending || void 0,
      className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
      onClick: (event) => {
        event.stopPropagation();
        run();
      },
      children: [
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: pending ? _lucidereact.Loader2 : action.icon, size: "sm", spin: pending }),
        action.label
      ]
    }
  );
}
function RecordQuickActions({ actions, label = "Quick actions", ...props }) {
  if (actions.length === 0) return null;
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _stack.Stack,
    {
      "data-slot": "record-quick-actions",
      role: "group",
      "aria-label": label,
      direction: "horizontal",
      gap: "sm",
      align: "center",
      wrap: true,
      ...props,
      children: actions.map((action) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0, QuickActionButton, { action }, action.id))
    }
  );
}




exports.RecordActivityUndo = RecordActivityUndo; exports.RecordQuickActions = RecordQuickActions;
