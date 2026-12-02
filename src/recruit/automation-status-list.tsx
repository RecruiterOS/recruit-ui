"use client";

import { EmptyState } from "@epicbagel/saas-kit/primitives/empty-state";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Icon, type IconProps } from "@epicbagel/saas-kit/primitives/icon";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { SectionHeader } from "@epicbagel/saas-kit/primitives/section-header";
import { Skeleton } from "@epicbagel/saas-kit/primitives/skeleton";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { StatusBadge } from "@epicbagel/saas-kit/primitives/status-badge";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { CircleCheck, CircleDashed, CircleX, LoaderCircle, Workflow } from "lucide-react";
import { useId, type ElementType, type HTMLAttributes, type Key, type ReactNode } from "react";

import type { CandidateEmptyCopy } from "./candidate-empty-copy";

/** How a background job's last run went, or that it has never run. */
export type AutomationRunStatus = "succeeded" | "failed" | "running" | "never";

/** One background job, already worded by the host. */
export interface AutomationStatusItem {
  id: Key;
  /** The job's name. */
  name: ReactNode;
  /** What it does, in a line. */
  description?: ReactNode;
  /** Whether it is set up to run. */
  installed: boolean;
  /** How often it runs, such as "Every hour". */
  schedule?: ReactNode;
  /** When it last ran, already formatted. Leave it out for a job that has never run. */
  lastRunAt?: ReactNode;
  /** How its last run went. Defaults to `succeeded` with a `lastRunAt`, `never` without one. */
  lastRunStatus?: AutomationRunStatus;
  /** The last line its run logged, as written. Shown in a monospaced line, cut to one line. */
  lastLog?: string;
  /** A control at the row's end, such as the host's Install or Run now. */
  action?: ReactNode;
}

/** Host-owned wording for the automations list's fixed parts. */
export interface AutomationStatusListLabels {
  installed: string;
  notInstalled: string;
  /** Before when a job last ran, such as "Last ran". */
  lastRun: ReactNode;
  /** How its last run went, beside when, and read by a screen reader. */
  status: Record<AutomationRunStatus, string>;
  /** Read before the last log line by a screen reader. */
  lastLog: string;
}

export type AutomationStatusListLabelOverrides = Partial<Omit<AutomationStatusListLabels, "status">> & {
  status?: Partial<Record<AutomationRunStatus, string>>;
};

const LABELS: AutomationStatusListLabels = {
  installed: "Installed",
  notInstalled: "Not installed",
  lastRun: "Last ran",
  status: { succeeded: "Succeeded", failed: "Failed", running: "Running", never: "Never run" },
  lastLog: "Last log line",
};

const RUN_GLYPHS: Record<AutomationRunStatus, ElementType> = {
  succeeded: CircleCheck,
  failed: CircleX,
  running: LoaderCircle,
  never: CircleDashed,
};

const RUN_TONES: Record<AutomationRunStatus, IconProps["tone"]> = {
  succeeded: "success",
  failed: "destructive",
  running: "info",
  never: "muted",
};

export interface AutomationStatusListProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  /** The jobs, in the order to show them. */
  items: readonly AutomationStatusItem[];
  /** The section heading. Defaults to "Automations". */
  title?: ReactNode;
  /** Skeleton rows while there are no jobs to show yet, and no count. */
  loading?: boolean;
  /** A failed load, worded by the host, in place of the list. */
  error?: ReactNode;
  /** The blank slate's wording. Defaults to "No automations yet". */
  empty?: CandidateEmptyCopy;
  /** Beside the heading, such as the host's Refresh. */
  action?: ReactNode;
  /** The kit PanelSection's divider. Defaults to `bottom`. */
  border?: "none" | "top" | "bottom";
  labels?: AutomationStatusListLabelOverrides;
}

function shown(node: ReactNode): boolean {
  return node != null && node !== false && node !== "";
}

/**
 * The background jobs that work a pipeline, and how each is doing, as a
 * counted section: each job's name, what it does and how often, whether it
 * is installed (a kit status badge), when it last ran and how that went (a
 * glyph and a word), and the last line it logged, monospaced and cut to one
 * line with the whole line in its tooltip. A skeleton shows while the jobs
 * load, the host's error when they couldn't be, and the kit's empty state
 * when there are none.
 *
 * The host owns the jobs, their wording and every control (`action`). The
 * root is the kit PanelSection, a section named by its title and marked
 * `data-slot="automation-status-list"`; each job is a list item marked
 * `data-slot="automation-status"` with `data-installed` and its last run's
 * status in `data-run-status`.
 */
export function AutomationStatusList({
  items,
  title = "Automations",
  loading = false,
  error,
  empty = { title: "No automations yet" },
  action,
  border = "bottom",
  labels,
  ...props
}: AutomationStatusListProps) {
  const titleId = useId();
  const text = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status } };
  const count = items.length;

  return (
    <PanelSection data-slot="automation-status-list" aria-labelledby={titleId} border={border} {...props}>
      <SectionHeader
        id={titleId}
        label={title}
        count={!loading && !shown(error) && count > 0 ? count : undefined}
        action={action}
      />
      {loading && count === 0 ? (
        <Stack gap="sm">
          <Skeleton preset="row" />
          <Skeleton preset="row" />
        </Stack>
      ) : shown(error) ? (
        <Text size="sm" tone="destructive" role="alert">
          {error}
        </Text>
      ) : count === 0 ? (
        <EmptyState
          variant="empty"
          size="inline"
          icon={Workflow}
          title={empty.title}
          // Without host wording, no description: the kit's generic one
          // ("Get started by creating...") doesn't fit a list of jobs.
          description={empty.description ?? ""}
        />
      ) : (
        <Stack as="ul" gap="none" divided>
          {items.map((item) => {
            const status = item.lastRunStatus ?? (shown(item.lastRunAt) ? "succeeded" : "never");
            return (
              <Stack
                key={item.id}
                as="li"
                data-slot="automation-status"
                data-installed={item.installed}
                data-run-status={status}
                direction="horizontal"
                gap="sm"
                align="start"
                paddingY="compact"
              >
                <FlexItem grow minWidth="zero">
                  <Stack direction="horizontal" gap="sm" align="center" wrap>
                    <Text as="span" size="sm" weight="medium">
                      {item.name}
                    </Text>
                    <StatusBadge tone={item.installed ? "success" : "neutral"}>
                      {item.installed ? text.installed : text.notInstalled}
                    </StatusBadge>
                  </Stack>
                  {shown(item.description) || shown(item.schedule) ? (
                    <Text size="xs" tone="muted" marginTop="tight">
                      {item.description}
                      {shown(item.description) && shown(item.schedule) ? <span aria-hidden> · </span> : null}
                      {item.schedule}
                    </Text>
                  ) : null}
                  <Stack
                    direction="horizontal"
                    gap="xs"
                    align="center"
                    marginTop="xs"
                    textSize="xs"
                    tone="muted"
                    data-slot="automation-last-run"
                  >
                    <Icon icon={RUN_GLYPHS[status]} size="xs" tone={RUN_TONES[status]} spin={status === "running"} />
                    {shown(item.lastRunAt) ? (
                      <span>
                        {text.lastRun} {item.lastRunAt}
                        <span aria-hidden> · </span>
                        {text.status[status]}
                      </span>
                    ) : (
                      <span>{text.status[status]}</span>
                    )}
                  </Stack>
                  {item.lastLog ? (
                    <Text
                      as="p"
                      size="xs"
                      tone="muted"
                      font="mono"
                      truncate
                      marginTop="xs"
                      title={item.lastLog}
                      data-slot="automation-last-log"
                    >
                      <span className="sr-only">{`${text.lastLog}: `}</span>
                      {item.lastLog}
                    </Text>
                  ) : null}
                </FlexItem>
                {shown(item.action) ? (
                  <Stack direction="horizontal" align="center" shrink={false}>
                    {item.action}
                  </Stack>
                ) : null}
              </Stack>
            );
          })}
        </Stack>
      )}
    </PanelSection>
  );
}
