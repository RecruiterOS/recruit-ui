// src/recruit/relative-date.tsx
import { useEffect, useMemo, useState } from "react";
import { format, intlFormatDistance } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@epicbagel/saas-kit/primitives/popover";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function parseDateValue(value) {
  if (value == null || value === "") return null;
  let date;
  if (value instanceof Date) {
    date = new Date(value.getTime());
  } else if (typeof value === "number" && Number.isInteger(value) && value >= 1e3 && value <= 9999) {
    date = new Date(value, 0, 1);
  } else if (typeof value === "number") {
    date = new Date(Math.abs(value) < 1e12 ? value * 1e3 : value);
  } else {
    const calendar = value.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
    date = calendar ? new Date(Number(calendar[1]), Number(calendar[2] ?? 1) - 1, Number(calendar[3] ?? 1)) : new Date(value);
  }
  return Number.isNaN(date.getTime()) ? null : date;
}
function relativeDateLabel(value, now = /* @__PURE__ */ new Date()) {
  const date = parseDateValue(value);
  return date ? intlFormatDistance(date, now, { locale: "en" }) : null;
}
function exactDateLabel(value) {
  const date = parseDateValue(value);
  if (!date) return null;
  const zone = new Intl.DateTimeFormat("en-GB", { timeZoneName: "short" }).formatToParts(date).find((part) => part.type === "timeZoneName")?.value;
  return `${format(date, "d MMM yyyy, HH:mm")}${zone ? ` ${zone}` : ""}`;
}
function RelativeDate({
  value,
  prefix,
  suffix,
  empty = "\u2014",
  size = "inherit",
  tone = "inherit",
  weight = "normal",
  now
}) {
  const [, refresh] = useState(0);
  useEffect(() => {
    if (now) return;
    const timer = globalThis.setInterval(() => refresh((tick) => tick + 1), 6e4);
    return () => globalThis.clearInterval(timer);
  }, [now]);
  const parsed = useMemo(() => parseDateValue(value), [value]);
  if (!parsed) return /* @__PURE__ */ jsx(Fragment, { children: empty });
  const relative = relativeDateLabel(parsed, now ?? /* @__PURE__ */ new Date());
  const exact = exactDateLabel(parsed);
  return /* @__PURE__ */ jsxs(Popover, { children: [
    /* @__PURE__ */ jsx(PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
      Text,
      {
        as: "span",
        variant: "inherit",
        size,
        tone,
        weight,
        role: "button",
        tabIndex: 0,
        "aria-label": `${relative}. Show date`,
        onClick: (event) => event.stopPropagation(),
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.currentTarget.click();
          }
        },
        style: {
          borderBottom: "1px dotted currentColor",
          borderRadius: 0,
          cursor: "pointer",
          textDecoration: "none"
        },
        children: [
          prefix,
          relative,
          suffix
        ]
      }
    ) }),
    /* @__PURE__ */ jsx(PopoverContent, { align: "start", width: "sm", padding: "compact", children: /* @__PURE__ */ jsx(Text, { size: "sm", weight: "medium", numeric: "tabular", children: exact }) })
  ] });
}

export {
  parseDateValue,
  relativeDateLabel,
  exactDateLabel,
  RelativeDate
};
