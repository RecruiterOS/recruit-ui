// src/recruit/record-notice-list.tsx
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { SectionHeader } from "@epicbagel/saas-kit/primitives/section-header";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { CircleAlert, Info, TriangleAlert } from "lucide-react";
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var DEFAULT_TONE_WORDS = {
  info: "Note",
  warning: "Warning",
  error: "Problem"
};
var GLYPHS = {
  info: Info,
  warning: TriangleAlert,
  error: CircleAlert
};
var GLYPH_TONES = {
  info: "muted",
  warning: "warning",
  error: "destructive"
};
function shown(node) {
  return node != null && node !== false && node !== "";
}
function RecordNoticeList({
  notices,
  title = "Notices",
  border = "none",
  labels,
  ...props
}) {
  const titleId = useId();
  if (notices.length === 0) return null;
  const words = { ...DEFAULT_TONE_WORDS, ...labels?.tone };
  return /* @__PURE__ */ jsxs(PanelSection, { "data-slot": "record-notice-list", "aria-labelledby": titleId, border, ...props, children: [
    /* @__PURE__ */ jsx(SectionHeader, { id: titleId, label: title, count: notices.length }),
    /* @__PURE__ */ jsx(Stack, { as: "ul", gap: "xs", children: notices.map((notice) => {
      const tone = notice.tone ?? "warning";
      const hasMeta = shown(notice.source) || shown(notice.timestamp);
      return /* @__PURE__ */ jsxs(
        Stack,
        {
          as: "li",
          "data-slot": "record-notice",
          "data-tone": tone,
          direction: "horizontal",
          gap: "sm",
          align: "start",
          surface: "muted",
          radius: "md",
          padding: "sm",
          textSize: "xs",
          children: [
            /* @__PURE__ */ jsx(Icon, { icon: GLYPHS[tone], size: "sm", tone: GLYPH_TONES[tone], align: "start" }),
            /* @__PURE__ */ jsxs(FlexItem, { grow: true, minWidth: "zero", children: [
              /* @__PURE__ */ jsxs(Text, { as: "p", variant: "inherit", weight: "medium", children: [
                /* @__PURE__ */ jsx("span", { className: "sr-only", children: `${words[tone]}: ` }),
                notice.title
              ] }),
              shown(notice.detail) ? /* @__PURE__ */ jsx(Text, { as: "p", variant: "inherit", tone: "muted", marginTop: "tight", children: notice.detail }) : null,
              hasMeta ? /* @__PURE__ */ jsxs(Text, { as: "p", variant: "inherit", tone: "muted", marginTop: "tight", children: [
                notice.source,
                shown(notice.source) && shown(notice.timestamp) ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }) : null,
                notice.timestamp
              ] }) : null
            ] }),
            shown(notice.action) ? /* @__PURE__ */ jsx(Stack, { direction: "horizontal", align: "center", shrink: false, children: notice.action }) : null
          ]
        },
        notice.id
      );
    }) })
  ] });
}

export {
  RecordNoticeList
};
