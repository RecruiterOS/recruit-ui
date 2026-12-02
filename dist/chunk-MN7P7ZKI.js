import {
  COARSE_POINTER_TOUCH_TARGET
} from "./chunk-YKEE5RQG.js";
import {
  useLatestCall
} from "./chunk-WMD6M2IP.js";

// src/recruit/record-activity-actions.tsx
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Loader2, Undo2 } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
var UNDO_LABELS = {
  undo: "Undo",
  undoName: (subject) => `Undo: ${subject}`,
  failed: "That didn't undo. Try again."
};
function RecordActivityUndo({ onUndo, subject, labels, ...props }) {
  const text = { ...UNDO_LABELS, ...labels };
  const { pendingArgs, failure, run } = useLatestCall(onUndo);
  const undoing = pendingArgs !== null;
  return /* @__PURE__ */ jsxs(Stack, { "data-slot": "record-activity-undo", direction: "horizontal", gap: "sm", align: "center", wrap: true, ...props, children: [
    /* @__PURE__ */ jsxs(
      Button,
      {
        type: "button",
        variant: "link-muted",
        size: "bare",
        disabled: undoing,
        "aria-label": text.undoName(subject),
        className: COARSE_POINTER_TOUCH_TARGET,
        onClick: (event) => {
          event.stopPropagation();
          run();
        },
        children: [
          /* @__PURE__ */ jsx(Icon, { icon: undoing ? Loader2 : Undo2, size: "xs", spin: undoing }),
          /* @__PURE__ */ jsx(Text, { as: "span", variant: "inherit", size: "xs", children: text.undo })
        ]
      }
    ),
    failure ? /* @__PURE__ */ jsx(Text, { as: "span", size: "xs", tone: "destructive", role: "alert", children: typeof text.failed === "function" ? text.failed(failure.cause) : text.failed }) : null
  ] });
}
function QuickActionButton({ action }) {
  const { pendingArgs, run } = useLatestCall(action.onSelect);
  const pending = pendingArgs !== null;
  return /* @__PURE__ */ jsxs(
    Button,
    {
      type: "button",
      variant: "outline",
      size: "sm",
      "data-action": action.id,
      disabled: action.disabled || pending,
      "aria-busy": pending || void 0,
      className: COARSE_POINTER_TOUCH_TARGET,
      onClick: (event) => {
        event.stopPropagation();
        run();
      },
      children: [
        /* @__PURE__ */ jsx(Icon, { icon: pending ? Loader2 : action.icon, size: "sm", spin: pending }),
        action.label
      ]
    }
  );
}
function RecordQuickActions({ actions, label = "Quick actions", ...props }) {
  if (actions.length === 0) return null;
  return /* @__PURE__ */ jsx(
    Stack,
    {
      "data-slot": "record-quick-actions",
      role: "group",
      "aria-label": label,
      direction: "horizontal",
      gap: "sm",
      align: "center",
      wrap: true,
      ...props,
      children: actions.map((action) => /* @__PURE__ */ jsx(QuickActionButton, { action }, action.id))
    }
  );
}

export {
  RecordActivityUndo,
  RecordQuickActions
};
