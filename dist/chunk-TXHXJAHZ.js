// src/recruit/automation-status-list.tsx
import { EmptyState } from "@epicbagel/saas-kit/primitives/empty-state";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { SectionHeader } from "@epicbagel/saas-kit/primitives/section-header";
import { Skeleton } from "@epicbagel/saas-kit/primitives/skeleton";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { StatusBadge } from "@epicbagel/saas-kit/primitives/status-badge";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { CircleCheck, CircleDashed, CircleX, LoaderCircle, Workflow } from "lucide-react";
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var LABELS = {
  installed: "Installed",
  notInstalled: "Not installed",
  lastRun: "Last ran",
  status: { succeeded: "Succeeded", failed: "Failed", running: "Running", never: "Never run" },
  lastLog: "Last log line"
};
var RUN_GLYPHS = {
  succeeded: CircleCheck,
  failed: CircleX,
  running: LoaderCircle,
  never: CircleDashed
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
  const titleId = useId();
  const text = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status } };
  const count = items.length;
  return /* @__PURE__ */ jsxs(PanelSection, { "data-slot": "automation-status-list", "aria-labelledby": titleId, border, ...props, children: [
    /* @__PURE__ */ jsx(
      SectionHeader,
      {
        id: titleId,
        label: title,
        count: !loading && !shown(error) && count > 0 ? count : void 0,
        action
      }
    ),
    loading && count === 0 ? /* @__PURE__ */ jsxs(Stack, { gap: "sm", children: [
      /* @__PURE__ */ jsx(Skeleton, { preset: "row" }),
      /* @__PURE__ */ jsx(Skeleton, { preset: "row" })
    ] }) : shown(error) ? /* @__PURE__ */ jsx(Text, { size: "sm", tone: "destructive", role: "alert", children: error }) : count === 0 ? /* @__PURE__ */ jsx(
      EmptyState,
      {
        variant: "empty",
        size: "inline",
        icon: Workflow,
        title: empty.title,
        description: empty.description ?? ""
      }
    ) : /* @__PURE__ */ jsx(Stack, { as: "ul", gap: "none", divided: true, children: items.map((item) => {
      const status = item.lastRunStatus ?? (shown(item.lastRunAt) ? "succeeded" : "never");
      return /* @__PURE__ */ jsxs(
        Stack,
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
            /* @__PURE__ */ jsxs(FlexItem, { grow: true, minWidth: "zero", children: [
              /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "sm", align: "center", wrap: true, children: [
                /* @__PURE__ */ jsx(Text, { as: "span", size: "sm", weight: "medium", children: item.name }),
                /* @__PURE__ */ jsx(StatusBadge, { tone: item.installed ? "success" : "neutral", children: item.installed ? text.installed : text.notInstalled })
              ] }),
              shown(item.description) || shown(item.schedule) ? /* @__PURE__ */ jsxs(Text, { size: "xs", tone: "muted", marginTop: "tight", children: [
                item.description,
                shown(item.description) && shown(item.schedule) ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }) : null,
                item.schedule
              ] }) : null,
              /* @__PURE__ */ jsxs(
                Stack,
                {
                  direction: "horizontal",
                  gap: "xs",
                  align: "center",
                  marginTop: "xs",
                  textSize: "xs",
                  tone: "muted",
                  "data-slot": "automation-last-run",
                  children: [
                    /* @__PURE__ */ jsx(Icon, { icon: RUN_GLYPHS[status], size: "xs", tone: RUN_TONES[status], spin: status === "running" }),
                    shown(item.lastRunAt) ? /* @__PURE__ */ jsxs("span", { children: [
                      text.lastRun,
                      " ",
                      item.lastRunAt,
                      /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }),
                      text.status[status]
                    ] }) : /* @__PURE__ */ jsx("span", { children: text.status[status] })
                  ]
                }
              ),
              item.lastLog ? /* @__PURE__ */ jsxs(
                Text,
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
                    /* @__PURE__ */ jsx("span", { className: "sr-only", children: `${text.lastLog}: ` }),
                    item.lastLog
                  ]
                }
              ) : null
            ] }),
            shown(item.action) ? /* @__PURE__ */ jsx(Stack, { direction: "horizontal", align: "center", shrink: false, children: item.action }) : null
          ]
        },
        item.id
      );
    }) })
  ] });
}

export {
  AutomationStatusList
};
