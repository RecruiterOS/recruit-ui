"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

var _chunkD5BXTRVNcjs = require('./chunk-D5BXTRVN.cjs');


var _chunkHYL5DULEcjs = require('./chunk-HYL5DULE.cjs');


var _chunkUSK6QY5Zcjs = require('./chunk-USK6QY5Z.cjs');


var _chunkHUCMR5O6cjs = require('./chunk-HUCMR5O6.cjs');

// src/recruit/lead-decision.tsx








var _alertdialog = require('@epicbagel/saas-kit/primitives/alert-dialog');
var _button = require('@epicbagel/saas-kit/primitives/button');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _label = require('@epicbagel/saas-kit/primitives/label');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
var leadDecisionOptions = [
  { value: "pursue", label: "Pursue" },
  { value: "later", label: "Later", reason: "required" },
  { value: "dismissed", label: "Dismiss", reason: "required", tone: "destructive" },
  { value: "lost", label: "Lost", reason: "required", tone: "destructive" }
];
var DECISION_LABELS = {
  stage: "Stage",
  decision: "Decision",
  reasonTitle: (option, subject) => `${option}: ${subject}`,
  reasonPlaceholder: "What decided it?",
  confirm: (option) => `Save ${option}`,
  reason: "Why",
  failed: "That didn't save. Try again."
};
function shown(node) {
  return node != null && node !== false && node !== "";
}
function isPromiseLike(value) {
  return value != null && typeof value.then === "function";
}
function LeadDecisionControl({
  subject,
  value = null,
  reason,
  options = leadDecisionOptions,
  onDecide,
  stage,
  trailing,
  disabled = false,
  labels,
  ...props
}) {
  const text = { ...DECISION_LABELS, ...labels };
  const stageId = _react.useId.call(void 0, );
  const [asking, setAsking] = _react.useState.call(void 0, null);
  const [saving, setSaving] = _react.useState.call(void 0, false);
  const [failure, setFailure] = _react.useState.call(void 0, null);
  const held = disabled || saving;
  const save = async (option, why) => {
    setFailure(null);
    let result;
    try {
      result = onDecide(option.value, why);
    } catch (cause) {
      setAsking(null);
      setFailure({ cause });
      return;
    }
    if (!isPromiseLike(result)) {
      setAsking(null);
      return;
    }
    setSaving(true);
    try {
      await result;
      setAsking(null);
    } catch (cause) {
      setAsking(null);
      setFailure({ cause });
    } finally {
      setSaving(false);
    }
  };
  const choose = (chosen) => {
    const option = options.find((candidate) => candidate.value === chosen);
    if (!option || held) return;
    if ((_nullishCoalesce(option.reason, () => ( "none"))) === "none") {
      void save(option, "");
      return;
    }
    setFailure(null);
    setAsking(option);
  };
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "lead-decision-control", "data-decision": _nullishCoalesce(value, () => ( "none")), gap: "compact", ...props, children: [
    stage ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", wrap: true, children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _label.Label, { htmlFor: stageId, appearance: "eyebrow", children: text.stage }),
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
        _chunkHUCMR5O6cjs.CandidateStageSelect,
        {
          id: stageId,
          value: stage.value,
          options: stage.options,
          onChange: stage.onChange,
          disabled,
          controlSize: "sm",
          className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET
        }
      )
    ] }) : null,
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _chunkHYL5DULEcjs.CandidateDecisionBar,
      {
        options: options.map((option) => ({ value: option.value, label: option.label })),
        value: _nullishCoalesce(value, () => ( void 0)),
        onChange: choose,
        disabled: held,
        ariaLabel: text.decision,
        layout: "inline",
        trailing
      }
    ),
    shown(reason) ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { size: "sm", tone: "muted", "data-slot": "lead-decision-reason", children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", weight: "medium", children: text.reason }),
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { "aria-hidden": true, children: ": " }),
      reason
    ] }) : null,
    failure ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", tone: "destructive", role: "alert", children: typeof text.failed === "function" ? text.failed(failure.cause) : text.failed }) : null,
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _chunkUSK6QY5Zcjs.CandidateDecisionReasonDialog,
      {
        open: asking !== null,
        title: asking ? text.reasonTitle(asking.label, subject) : null,
        suggestions: _optionalChain([asking, 'optionalAccess', _ => _.suggestions]),
        placeholder: text.reasonPlaceholder,
        confirmLabel: asking ? text.confirm(asking.label) : null,
        confirmTone: _nullishCoalesce(_optionalChain([asking, 'optionalAccess', _2 => _2.tone]), () => ( "default")),
        reasonOptional: _optionalChain([asking, 'optionalAccess', _3 => _3.reason]) === "optional",
        onSubmit: async (why) => {
          if (asking) await save(asking, why);
        },
        onClose: () => {
          if (!saving) setAsking(null);
        }
      }
    )
  ] });
}
var MOVE_LABELS = {
  move: "Move to client",
  confirmTitle: (subject) => `Move ${subject} to clients?`,
  confirmDescription: "It leaves the leads board and opens as a client. You can undo this.",
  confirm: "Move to client",
  cancel: "Cancel",
  moved: "Moved to client",
  undo: "Undo",
  undoName: (subject) => `Undo moving ${subject} to clients`,
  failed: "That didn't move. Try again.",
  undoFailed: "That didn't undo. Try again."
};
function failureText(wording, failure) {
  return typeof wording === "function" ? wording(failure.cause) : wording;
}
function LeadMoveToClient({
  subject,
  moved,
  onMove,
  onUndo,
  disabled = false,
  labels,
  ...props
}) {
  const text = { ...MOVE_LABELS, ...labels };
  const [confirming, setConfirming] = _react.useState.call(void 0, false);
  const [moving, setMoving] = _react.useState.call(void 0, false);
  const [undoing, setUndoing] = _react.useState.call(void 0, false);
  const [failure, setFailure] = _react.useState.call(void 0, null);
  const [undoFailure, setUndoFailure] = _react.useState.call(void 0, null);
  const moveButton = _react.useRef.call(void 0, null);
  const undoButton = _react.useRef.call(void 0, null);
  const status = _react.useRef.call(void 0, null);
  const focusAfter = _react.useRef.call(void 0, null);
  const movedNow = _react.useRef.call(void 0, moved);
  movedNow.current = moved;
  _react.useEffect.call(void 0, () => {
    if (focusAfter.current === "moved" && moved && !confirming) {
      focusAfter.current = null;
      _optionalChain([(_nullishCoalesce(undoButton.current, () => ( status.current))), 'optionalAccess', _4 => _4.focus, 'call', _5 => _5()]);
    } else if (focusAfter.current === "unmoved" && !moved) {
      focusAfter.current = null;
      _optionalChain([moveButton, 'access', _6 => _6.current, 'optionalAccess', _7 => _7.focus, 'call', _8 => _8()]);
    }
  });
  const confirm = async () => {
    setFailure(null);
    setMoving(true);
    try {
      await onMove();
      focusAfter.current = "moved";
      setConfirming(false);
    } catch (cause) {
      setFailure({ cause });
    } finally {
      setMoving(false);
    }
  };
  const undo = async () => {
    if (!onUndo) return;
    setUndoFailure(null);
    setUndoing(true);
    try {
      await onUndo();
      focusAfter.current = "unmoved";
    } catch (cause) {
      setUndoFailure({ cause });
    } finally {
      setUndoing(false);
    }
  };
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
    _stack.Stack,
    {
      "data-slot": "lead-move-to-client",
      "data-moved": moved || void 0,
      direction: "horizontal",
      gap: "sm",
      align: "center",
      wrap: true,
      ...props,
      children: [
        moved ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
            _stack.Stack,
            {
              ref: status,
              role: "status",
              tabIndex: -1,
              direction: "horizontal",
              gap: "xs",
              align: "center",
              className: "focus:outline-hidden",
              children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.CircleCheck, size: "sm", tone: "success" }),
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", size: "sm", weight: "medium", children: text.moved })
              ]
            }
          ),
          onUndo ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
            _button.Button,
            {
              ref: undoButton,
              type: "button",
              variant: "ghost",
              size: "sm",
              disabled: disabled || undoing,
              "aria-label": text.undoName(subject),
              className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
              onClick: () => void undo(),
              children: [
                /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: undoing ? _lucidereact.Loader2 : _lucidereact.Undo2, size: "sm", spin: undoing }),
                text.undo
              ]
            }
          ) : null,
          undoFailure ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", size: "sm", tone: "destructive", role: "alert", children: failureText(text.undoFailed, undoFailure) }) : null
        ] }) : /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
          _button.Button,
          {
            ref: moveButton,
            type: "button",
            size: "sm",
            disabled,
            className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
            onClick: () => {
              setFailure(null);
              setConfirming(true);
            },
            children: [
              text.move,
              /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ArrowRight, size: "sm" })
            ]
          }
        ),
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
          _alertdialog.AlertDialog,
          {
            open: confirming,
            onOpenChange: (open) => {
              if (!open && !moving) setConfirming(false);
            },
            children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
              _alertdialog.AlertDialogContent,
              {
                onCloseAutoFocus: (event) => {
                  event.preventDefault();
                  if (focusAfter.current === "moved" && movedNow.current) {
                    focusAfter.current = null;
                    _optionalChain([(_nullishCoalesce(undoButton.current, () => ( status.current))), 'optionalAccess', _9 => _9.focus, 'call', _10 => _10()]);
                  } else {
                    _optionalChain([moveButton, 'access', _11 => _11.current, 'optionalAccess', _12 => _12.focus, 'call', _13 => _13()]);
                  }
                },
                children: [
                  /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _alertdialog.AlertDialogHeader, { children: [
                    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _alertdialog.AlertDialogTitle, { children: text.confirmTitle(subject) }),
                    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _alertdialog.AlertDialogDescription, { children: text.confirmDescription }),
                    failure ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { size: "sm", tone: "destructive", role: "alert", children: failureText(text.failed, failure) }) : null
                  ] }),
                  /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _alertdialog.AlertDialogFooter, { children: [
                    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _alertdialog.AlertDialogCancel, { disabled: moving, children: text.cancel }),
                    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _button.Button, { type: "button", grow: true, disabled: moving, onClick: () => void confirm(), children: [
                      moving ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.Loader2, size: "sm", spin: true }) : null,
                      text.confirm
                    ] })
                  ] })
                ]
              }
            )
          }
        )
      ]
    }
  );
}





exports.leadDecisionOptions = leadDecisionOptions; exports.LeadDecisionControl = LeadDecisionControl; exports.LeadMoveToClient = LeadMoveToClient;
