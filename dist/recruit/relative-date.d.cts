import * as react from 'react';
import { ReactNode } from 'react';

type RelativeDateValue = string | number | Date | null | undefined;
interface RelativeDateProps {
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
declare function parseDateValue(value: RelativeDateValue): Date | null;
declare function relativeDateLabel(value: RelativeDateValue, now?: Date): string | null;
declare function exactDateLabel(value: RelativeDateValue): string | null;
/**
 * Show relative time and open the local timestamp from its trigger.
 */
declare function RelativeDate({ value, prefix, suffix, empty, size, tone, weight, now, }: RelativeDateProps): react.JSX.Element;

export { RelativeDate, type RelativeDateProps, type RelativeDateValue, exactDateLabel, parseDateValue, relativeDateLabel };
