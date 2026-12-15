#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const clientEntryBases = [
  "index",
  "blocks",
  "recruit/index",
  "recruit/call-reconcile-card",
  "recruit/candidate-activity-timeline",
  "recruit/candidate-add-to-job-popover",
  "recruit/candidate-assessment",
  "recruit/candidate-call-card",
  "recruit/candidate-card-columns-toggle",
  "recruit/candidate-card-list",
  "recruit/candidate-career-history-panel",
  "recruit/candidate-career-history-timeline",
  "recruit/candidate-channel-actions",
  "recruit/candidate-contact-channels-menu",
  "recruit/candidate-decision-bar",
  "recruit/candidate-client-decision",
  "recruit/candidate-decision-buttons",
  "recruit/candidate-decision-reason-dialog",
  "recruit/candidate-decision-reason-sheet",
  "recruit/candidate-destination-status",
  "recruit/candidate-detail-layout",
  "recruit/candidate-favourite-button",
  "recruit/candidate-filter-chips",
  "recruit/candidate-header-actions",
  "recruit/candidate-inline-card",
  "recruit/candidate-notes",
  "recruit/candidate-outreach-composer",
  "recruit/candidate-outreach-drafts",
  "recruit/candidate-pipeline-board",
  "recruit/candidate-pipeline-card",
  "recruit/candidate-pipeline-list",
  "recruit/candidate-presentation-recorder",
  "recruit/candidate-profile-dialog",
  "recruit/candidate-profile-link-button",
  "recruit/candidate-quote",
  "recruit/candidate-relationship-card",
  "recruit/candidate-review-action-row",
  "recruit/candidate-review-card",
  "recruit/candidate-role-matches",
  "recruit/candidate-selectable-avatar",
  "recruit/candidate-share-dialog",
  "recruit/candidate-shared-profile",
  "recruit/candidate-shared-profile-button",
  "recruit/candidate-shared-profile-sections",
  "recruit/candidate-shortlist",
  "recruit/candidate-shortlist-card",
  "recruit/candidate-shortlist-review",
  "recruit/candidate-signal-list",
  "recruit/candidate-signal-menu",
  "recruit/candidate-stage-actions",
  "recruit/candidate-stage-select",
  "recruit/candidate-voice-note",
  "recruit/client-search-conversation",
  "recruit/client-search-page",
  "recruit/client-search-sections",
  "recruit/current-company-popover",
  "recruit/document-list",
  "recruit/job-brief-card",
  "recruit/job-brief-changes",
  "recruit/job-search-progress",
  "recruit/job-summary-card",
  "recruit/matched-call-card",
  "recruit/automation-status-list",
  "recruit/lead-card",
  "recruit/lead-decision",
  "recruit/lead-header",
  "recruit/record-activity-actions",
  "recruit/record-activity-fields",
  "recruit/record-follow-up",
  "recruit/record-next-step",
  "recruit/record-notice-list",
  "recruit/record-task-list",
  "recruit/record-touch-timeline",
  "recruit/company-logo",
  "recruit/relative-date",
  "recruit/sourcing-trace",
  "recruit/sourcing-blocker-card",
];
const clientEntries = clientEntryBases.flatMap((entry) => [
  `dist/${entry}.js`,
  `dist/${entry}.cjs`,
]);
const clientDirective = /^[\uFEFF\s]*["']use client["'];/;

for (const pathFromRoot of clientEntries) {
  const output = readFileSync(join(root, pathFromRoot), "utf8");
  if (!clientDirective.test(output)) {
    throw new Error(`Built client entry lost its directive: ${pathFromRoot}`);
  }
}

console.log(`client boundaries preserved in ${clientEntries.length} package entries`);
