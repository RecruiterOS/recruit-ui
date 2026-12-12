// src/recruit/record-next-step.tsx
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { AlarmClock, ArrowRight, Clock, Hourglass, Zap } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
var DEFAULT_LABELS = {
  urgency: { now: "Act now", overdue: "Overdue", due: "", waiting: "", none: "" }
};
var GLYPHS = {
  now: Zap,
  overdue: AlarmClock,
  due: Clock,
  waiting: Hourglass,
  none: ArrowRight
};
var GLYPH_TONES = {
  now: "warning",
  overdue: "destructive",
  due: "inherit",
  waiting: "muted",
  none: "muted"
};
var EMPHASISED = /* @__PURE__ */ new Set(["now", "overdue"]);
function shown(node) {
  return node != null && node !== false && node !== "";
}
function RecordNextStep({
  step,
  due,
  dueDateTime,
  urgency = "none",
  icon,
  size = "compact",
  action,
  as = "div",
  labels,
  ...props
}) {
  const word = labels?.urgency?.[urgency] ?? DEFAULT_LABELS.urgency[urgency];
  const compact = size === "compact";
  const emphasised = EMPHASISED.has(urgency);
  const Due = dueDateTime ? "time" : "span";
  const glyph = /* @__PURE__ */ jsx(Icon, { icon: icon ?? GLYPHS[urgency], size: compact ? "xs" : "sm", tone: GLYPH_TONES[urgency], filled: urgency === "now" });
  return /* @__PURE__ */ jsxs(
    Stack,
    {
      as,
      "data-slot": "record-next-step",
      "data-urgency": urgency,
      direction: "horizontal",
      gap: "xs",
      align: compact ? "center" : "start",
      minWidth: "zero",
      ...props,
      children: [
        compact ? glyph : (
          // A box one line of the step's own text tall, with the glyph in its
          // middle: it sits on the first line however tall the theme's lines
          // are, and stays there when the step wraps.
          /* @__PURE__ */ jsx(Text, { as: "span", size: "sm", shrink: false, "data-slot": "record-next-step-glyph", className: "inline-flex h-[1lh] items-center", children: glyph })
        ),
        /* @__PURE__ */ jsxs(
          Text,
          {
            as: "span",
            display: "block",
            grow: true,
            minWidth: "zero",
            size: compact ? "xs" : "sm",
            weight: emphasised ? "semibold" : "normal",
            tone: urgency === "waiting" || urgency === "none" ? "muted" : "inherit",
            truncate: compact,
            children: [
              word ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: `${word}: ` }) : null,
              step,
              shown(due) ? /* @__PURE__ */ jsxs(Text, { as: "span", variant: "inherit", tone: "muted", weight: "normal", children: [
                /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }),
                /* @__PURE__ */ jsx(Due, { ...dueDateTime ? { dateTime: dueDateTime } : {}, children: due })
              ] }) : null
            ]
          }
        ),
        shown(action) ? /* @__PURE__ */ jsx(Stack, { as: "span", direction: "horizontal", align: "center", shrink: false, children: action }) : null
      ]
    }
  );
}

export {
  RecordNextStep
};
