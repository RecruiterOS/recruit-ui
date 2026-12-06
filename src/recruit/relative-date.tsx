"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { format, intlFormatDistance } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@epicbagel/saas-kit/primitives/popover";
import { Text } from "@epicbagel/saas-kit/primitives/text";

export type RelativeDateValue = string | number | Date | null | undefined;

export interface RelativeDateProps {
  value: RelativeDateValue;
  prefix?: ReactNode;
  suffix?: ReactNode;
  empty?: ReactNode;
  size?: "inherit" | "micro" | "xs" | "sm" | "base" | "lg";
  tone?: "inherit" | "muted" | "subtle" | "soft" | "primary" | "success" | "warning" | "destructive";
  weight?: "normal" | "medium" | "semibold";
  /** Test/story override. Production callers should let the component use now. */
  now?: Date;
}

export function parseDateValue(value: RelativeDateValue): Date | null {
  if (value == null || value === "") return null;
  let date: Date;
  if (value instanceof Date) {
    date = new Date(value.getTime());
  } else if (typeof value === "number" && Number.isInteger(value) && value >= 1000 && value <= 9999) {
    date = new Date(value, 0, 1);
  } else if (typeof value === "number") {
    date = new Date(Math.abs(value) < 1_000_000_000_000 ? value * 1000 : value);
  } else {
    // Calendar-only values represent a local day/month/year, not UTC midnight.
    // That prevents a UK-authored "8 Jul" becoming "7 Jul" for a US viewer.
    const calendar = value.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
    date = calendar
      ? new Date(Number(calendar[1]), Number(calendar[2] ?? 1) - 1, Number(calendar[3] ?? 1))
      : new Date(value);
  }
  return Number.isNaN(date.getTime()) ? null : date;
}

export function relativeDateLabel(value: RelativeDateValue, now = new Date()): string | null {
  const date = parseDateValue(value);
  return date ? intlFormatDistance(date, now, { locale: "en" }) : null;
}

export function exactDateLabel(value: RelativeDateValue): string | null {
  const date = parseDateValue(value);
  if (!date) return null;
  const zone = new Intl.DateTimeFormat("en-GB", { timeZoneName: "short" })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value;
  return `${format(date, "d MMM yyyy, HH:mm")}${zone ? ` ${zone}` : ""}`;
}

/**
 * Show relative time and open the local timestamp from its trigger.
 */
export function RelativeDate({
  value,
  prefix,
  suffix,
  empty = "—",
  size = "inherit",
  tone = "inherit",
  weight = "normal",
  now,
}: RelativeDateProps) {
  const [, refresh] = useState(0);
  useEffect(() => {
    if (now) return;
    const timer = globalThis.setInterval(() => refresh((tick) => tick + 1), 60_000);
    return () => globalThis.clearInterval(timer);
  }, [now]);

  const parsed = useMemo(() => parseDateValue(value), [value]);
  if (!parsed) return <>{empty}</>;

  const relative = relativeDateLabel(parsed, now ?? new Date())!;
  const exact = exactDateLabel(parsed)!;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Text
          as="span"
          variant="inherit"
          size={size}
          tone={tone}
          weight={weight}
          role="button"
          tabIndex={0}
          aria-label={`${relative}. Show date`}
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.currentTarget.click();
            }
          }}
          style={{
            borderBottom: "1px dotted currentColor",
            borderRadius: 0,
            cursor: "pointer",
            textDecoration: "none",
          }}
        >
          {prefix}{relative}{suffix}
        </Text>
      </PopoverTrigger>
      <PopoverContent align="start" width="sm" padding="compact">
        <Text size="sm" weight="medium" numeric="tabular">{exact}</Text>
      </PopoverContent>
    </Popover>
  );
}
