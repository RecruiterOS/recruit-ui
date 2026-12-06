import {
  COARSE_POINTER_TOUCH_TARGET
} from "./chunk-YKEE5RQG.js";
import {
  CandidateDecisionBar
} from "./chunk-TMC65IQ7.js";
import {
  CandidateDecisionReasonDialog
} from "./chunk-JNUWDHFV.js";
import {
  CandidateStageSelect
} from "./chunk-VOKP2HLR.js";

// src/recruit/lead-decision.tsx
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@epicbagel/saas-kit/primitives/alert-dialog";
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Label } from "@epicbagel/saas-kit/primitives/label";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { ArrowRight, CircleCheck, Loader2, Undo2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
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
  const stageId = useId();
  const [asking, setAsking] = useState(null);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState(null);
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
    if ((option.reason ?? "none") === "none") {
      void save(option, "");
      return;
    }
    setFailure(null);
    setAsking(option);
  };
  return /* @__PURE__ */ jsxs(Stack, { "data-slot": "lead-decision-control", "data-decision": value ?? "none", gap: "compact", ...props, children: [
    stage ? /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "sm", align: "center", wrap: true, children: [
      /* @__PURE__ */ jsx(Label, { htmlFor: stageId, appearance: "eyebrow", children: text.stage }),
      /* @__PURE__ */ jsx(
        CandidateStageSelect,
        {
          id: stageId,
          value: stage.value,
          options: stage.options,
          onChange: stage.onChange,
          disabled,
          controlSize: "sm",
          className: COARSE_POINTER_TOUCH_TARGET
        }
      )
    ] }) : null,
    /* @__PURE__ */ jsx(
      CandidateDecisionBar,
      {
        options: options.map((option) => ({ value: option.value, label: option.label })),
        value: value ?? void 0,
        onChange: choose,
        disabled: held,
        ariaLabel: text.decision,
        layout: "inline",
        trailing
      }
    ),
    shown(reason) ? /* @__PURE__ */ jsxs(Text, { size: "sm", tone: "muted", "data-slot": "lead-decision-reason", children: [
      /* @__PURE__ */ jsx(Text, { as: "span", variant: "inherit", weight: "medium", children: text.reason }),
      /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: ": " }),
      reason
    ] }) : null,
    failure ? /* @__PURE__ */ jsx(Text, { size: "sm", tone: "destructive", role: "alert", children: typeof text.failed === "function" ? text.failed(failure.cause) : text.failed }) : null,
    /* @__PURE__ */ jsx(
      CandidateDecisionReasonDialog,
      {
        open: asking !== null,
        title: asking ? text.reasonTitle(asking.label, subject) : null,
        suggestions: asking?.suggestions,
        placeholder: text.reasonPlaceholder,
        confirmLabel: asking ? text.confirm(asking.label) : null,
        confirmTone: asking?.tone ?? "default",
        reasonOptional: asking?.reason === "optional",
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
  const [confirming, setConfirming] = useState(false);
  const [moving, setMoving] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const [failure, setFailure] = useState(null);
  const [undoFailure, setUndoFailure] = useState(null);
  const moveButton = useRef(null);
  const undoButton = useRef(null);
  const status = useRef(null);
  const focusAfter = useRef(null);
  const movedNow = useRef(moved);
  movedNow.current = moved;
  useEffect(() => {
    if (focusAfter.current === "moved" && moved && !confirming) {
      focusAfter.current = null;
      (undoButton.current ?? status.current)?.focus();
    } else if (focusAfter.current === "unmoved" && !moved) {
      focusAfter.current = null;
      moveButton.current?.focus();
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
  return /* @__PURE__ */ jsxs(
    Stack,
    {
      "data-slot": "lead-move-to-client",
      "data-moved": moved || void 0,
      direction: "horizontal",
      gap: "sm",
      align: "center",
      wrap: true,
      ...props,
      children: [
        moved ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs(
            Stack,
            {
              ref: status,
              role: "status",
              tabIndex: -1,
              direction: "horizontal",
              gap: "xs",
              align: "center",
              className: "focus:outline-hidden",
              children: [
                /* @__PURE__ */ jsx(Icon, { icon: CircleCheck, size: "sm", tone: "success" }),
                /* @__PURE__ */ jsx(Text, { as: "span", size: "sm", weight: "medium", children: text.moved })
              ]
            }
          ),
          onUndo ? /* @__PURE__ */ jsxs(
            Button,
            {
              ref: undoButton,
              type: "button",
              variant: "ghost",
              size: "sm",
              disabled: disabled || undoing,
              "aria-label": text.undoName(subject),
              className: COARSE_POINTER_TOUCH_TARGET,
              onClick: () => void undo(),
              children: [
                /* @__PURE__ */ jsx(Icon, { icon: undoing ? Loader2 : Undo2, size: "sm", spin: undoing }),
                text.undo
              ]
            }
          ) : null,
          undoFailure ? /* @__PURE__ */ jsx(Text, { as: "span", size: "sm", tone: "destructive", role: "alert", children: failureText(text.undoFailed, undoFailure) }) : null
        ] }) : /* @__PURE__ */ jsxs(
          Button,
          {
            ref: moveButton,
            type: "button",
            size: "sm",
            disabled,
            className: COARSE_POINTER_TOUCH_TARGET,
            onClick: () => {
              setFailure(null);
              setConfirming(true);
            },
            children: [
              text.move,
              /* @__PURE__ */ jsx(Icon, { icon: ArrowRight, size: "sm" })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          AlertDialog,
          {
            open: confirming,
            onOpenChange: (open) => {
              if (!open && !moving) setConfirming(false);
            },
            children: /* @__PURE__ */ jsxs(
              AlertDialogContent,
              {
                onCloseAutoFocus: (event) => {
                  event.preventDefault();
                  if (focusAfter.current === "moved" && movedNow.current) {
                    focusAfter.current = null;
                    (undoButton.current ?? status.current)?.focus();
                  } else {
                    moveButton.current?.focus();
                  }
                },
                children: [
                  /* @__PURE__ */ jsxs(AlertDialogHeader, { children: [
                    /* @__PURE__ */ jsx(AlertDialogTitle, { children: text.confirmTitle(subject) }),
                    /* @__PURE__ */ jsx(AlertDialogDescription, { children: text.confirmDescription }),
                    failure ? /* @__PURE__ */ jsx(Text, { size: "sm", tone: "destructive", role: "alert", children: failureText(text.failed, failure) }) : null
                  ] }),
                  /* @__PURE__ */ jsxs(AlertDialogFooter, { children: [
                    /* @__PURE__ */ jsx(AlertDialogCancel, { disabled: moving, children: text.cancel }),
                    /* @__PURE__ */ jsxs(Button, { type: "button", grow: true, disabled: moving, onClick: () => void confirm(), children: [
                      moving ? /* @__PURE__ */ jsx(Icon, { icon: Loader2, size: "sm", spin: true }) : null,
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

export {
  leadDecisionOptions,
  LeadDecisionControl,
  LeadMoveToClient
};
