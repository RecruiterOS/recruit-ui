#!/usr/bin/env node

import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fixtureRoot = mkdtempSync(join(tmpdir(), "recruit-ui-consumers-"));
const packageLink = join(
  fixtureRoot,
  "node_modules",
  "@recruiteros",
  "recruit-ui",
);

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    stdio: "pipe",
  });
  if (result.status !== 0) {
    process.stderr.write(result.stdout);
    process.stderr.write(result.stderr);
    throw new Error(`${command} ${args.join(" ")} failed`);
  }
}

const consumerSource = `
import { formatCalendarDate } from "@recruiteros/recruit-ui/core";
import {
  CandidateDecisionBar,
  CandidateProfileDialog,
} from "@recruiteros/recruit-ui/recruit";
import {
  CandidateDecisionReasonSheet,
  type CandidateDecisionReasonSheetProps,
} from "@recruiteros/recruit-ui/recruit/candidate-decision-reason-sheet";
import {
  CandidatePipelineBoard,
  type CandidatePipelineBoardProps,
} from "@recruiteros/recruit-ui/recruit/candidate-pipeline-board";
import {
  CandidateShareDialog,
  candidateShareLinkText,
  type CandidateShareChoices,
  type CandidateShareDialogProps,
  type CandidateShareNoteFormat,
} from "@recruiteros/recruit-ui/recruit/candidate-share-dialog";
import {
  CandidateSharedProfile,
  type CandidateSharedProfileProps,
} from "@recruiteros/recruit-ui/recruit/candidate-shared-profile";
import {
  CandidateSharedProfileNotes,
  CandidateSharedProfileSwitcher,
  type CandidateSharedProfileClientNote,
} from "@recruiteros/recruit-ui/recruit/candidate-shared-profile-sections";
import {
  ClientSearchConversation,
  type ClientSearchConversationItem,
  type ClientSearchTurn,
} from "@recruiteros/recruit-ui/recruit/client-search-conversation";
import { ClientSearchPage, type ClientSearchPageProps } from "@recruiteros/recruit-ui/recruit/client-search-page";
import {
  ClientSearchDelivery,
  ClientSearchQuestion,
  type ClientSearchPerson,
} from "@recruiteros/recruit-ui/recruit/client-search-sections";
import { clientSearchThread } from "@recruiteros/recruit-ui/recruit/client-search-thread";
import { JobBriefChanges, type JobBriefChangesProps } from "@recruiteros/recruit-ui/recruit/job-brief-changes";
import {
  jobBriefChangeText,
  jobBriefVersionLabel,
  jobBriefView,
  type JobBriefChange,
  type JobBriefView,
} from "@recruiteros/recruit-ui/recruit/job-brief-view";
import {
  RecordActivityFields,
  emptyRecordActivity,
  type RecordActivityFieldsProps,
  type RecordActivityValue,
} from "@recruiteros/recruit-ui/recruit/record-activity-fields";
import {
  RecordFollowUpCard,
  RecordFollowUpRow,
  type RecordFollowUpCardProps,
  type RecordFollowUpRowProps,
} from "@recruiteros/recruit-ui/recruit/record-follow-up";
import { recordTouchIcon, recordTouchTitle, type RecordTouchChannel } from "@recruiteros/recruit-ui/recruit/record-touch";
import {
  RecordTouchTimeline,
  recordTouchChannelLabels,
  type RecordTouchItem,
  type RecordTouchTimelineProps,
} from "@recruiteros/recruit-ui/recruit/record-touch-timeline";

void formatCalendarDate;
void CandidateDecisionBar;
void CandidateProfileDialog;
void JobBriefChanges;
const view: JobBriefView = jobBriefView({ roleTitle: "Fictional role" });
void view;
const change: JobBriefChange = { kind: "added", field: "must-have", item: "Fictional skill" };
const props: JobBriefChangesProps = { changes: [change], version: 2 };
const words: string = jobBriefChangeText(change) + jobBriefVersionLabel({ number: 2, current: true });
void props;
void words;
void CandidateDecisionReasonSheet;
const sheet: CandidateDecisionReasonSheetProps = {
  open: true,
  decision: "no",
  reasons: ["Fictional reason"],
  onConfirm: async (reason?: string) => void reason,
  onClose: () => undefined,
};
void sheet;
void CandidatePipelineBoard;
interface FictionalPerson { id: number; name: string; stage: string }
const board: CandidatePipelineBoardProps<FictionalPerson> = {
  columns: [{ id: "fictional-stage", title: "Fictional stage", count: 1, tone: "success" }],
  items: [{ id: 1, name: "Fictional Person", stage: "fictional-stage" }],
  getId: (person) => person.id,
  getStage: (person) => person.stage,
  getName: (person) => person.name,
  onMove: async (person, toStage) => void [person.id, toStage],
  searchTerm: "",
  onSearchChange: (term) => void term,
};
void board;
void ClientSearchConversation;
void ClientSearchDelivery;
void ClientSearchQuestion;
const turns: ClientSearchTurn[] = [
  { id: "t1", from: "client", body: "Fictional brief", createdAt: "2026-01-01T10:00:00Z" },
  { id: "t2", from: "agency", body: "Fictional reply", createdAt: "2026-01-01T10:01:00Z" },
];
const person: ClientSearchPerson = { id: "p1", name: "Fictional Person", decision: "yes", reason: "Fictional reason" };
// A thread built from the turns alone still fits what the conversation takes.
const thread: readonly ClientSearchConversationItem[] = clientSearchThread({ turns });
const searchPage: ClientSearchPageProps = {
  title: "Fictional role",
  agentName: "Fictional agency",
  draft: true,
  thread,
  deliveries: [{ id: "d1", title: "Fictional shortlist", people: [person], deliveredAt: "2026-01-02T09:00:00Z" }],
  onReply: async (words: string, files: File[]) => void [words, files.length],
  onDecide: async (who, decision, reason) => void [who.id, decision, reason],
  call: { href: "https://example.com/book" },
};
void searchPage;
void ClientSearchPage;
void CandidateSharedProfile;
void CandidateSharedProfileNotes;
void CandidateSharedProfileSwitcher;
const clientNote: CandidateSharedProfileClientNote = { id: 1, text: "Fictional note", date: "Fictional date" };
const sharedProfile: CandidateSharedProfileProps = {
  person: { name: "Fictional Person", title: "Fictional role", yearsExperience: 9 },
  anonymised: false,
  people: [{ id: "p1", name: "Fictional Person" }, { id: "p2", name: "Another Fictional Person" }],
  personId: "p1",
  onPersonChange: async (id: string) => void id,
  note: { text: "Fictional note", author: "Fictional Author" },
  fit: {
    roleTitle: "Fictional role",
    grade: { grade: "A", label: "Fictional fit", tone: "success" },
    evidence: [{ text: "Fictional evidence", sentiment: "positive" }],
    groups: [{ title: "Fictional heading", items: [{ text: "Fictional line", sentiment: "warning" }] }],
  },
  experience: [{ title: "Fictional role", company: "Fictional company", dateRange: "2020 – 2024" }],
  education: [{ title: "Fictional degree", institution: "Fictional university", date: "2012" }],
  skills: ["Fictional skill"],
  decision: "yes",
  onDecide: async (decision, reason) => void [decision, reason],
  reasonPrompt: "sheet",
  reasonSheet: { labels: { failed: (cause: unknown) => String(cause) } },
  decisionLabels: { failed: (cause: unknown) => String(cause) },
  clientNotes: [clientNote],
  onAddNote: async (text: string) => void text,
};
void sharedProfile;
void CandidateShareDialog;
const shareChoices: CandidateShareChoices = { audience: "client", anonymised: false, note: "" };
const shareDialog: CandidateShareDialogProps = {
  open: true,
  onOpenChange: (open: boolean) => void open,
  candidateName: "Fictional Person",
  audiences: [{ id: "client", label: "Fictional audience", live: false }],
  anonymisable: true,
  note: true,
  noteFormat: "written",
  onNoteFormatChange: (format: CandidateShareNoteFormat) => void format,
  defaultChoices: shareChoices,
  onShare: async (choices) => "https://example.com/p/" + (choices.audience ?? ""),
};
void shareDialog;
const shortLink: string = candidateShareLinkText("https://example.com/p/fictional");
void shortLink;
void RecordTouchTimeline;
void RecordActivityFields;
void RecordFollowUpCard;
void RecordFollowUpRow;
void recordTouchIcon;
const touchChannel: RecordTouchChannel = "linkedin";
const touch: RecordTouchItem = { id: "t1", channel: touchChannel, direction: "in", occurredAt: "2026-01-02T09:00:00Z", body: "Fictional reply" };
const touchTimeline: RecordTouchTimelineProps = { touches: [touch], groupBy: "month", timeZone: "UTC", now: new Date(0) };
void touchTimeline;
const activity: RecordActivityValue = emptyRecordActivity(new Date(0));
const activityFields: RecordActivityFieldsProps = {
  value: activity,
  onChange: (value: RecordActivityValue) => void value,
  channels: ["call", touchChannel],
  labels: { channels: { call: recordTouchChannelLabels.call } },
};
void activityFields;
const followUp: RecordFollowUpCardProps = {
  name: "Fictional Person",
  reason: { step: "Fictional reason", urgency: "now" },
  messages: [{ id: "m1", label: recordTouchTitle(touch), body: touch.body }],
  draft: { title: "Fictional draft", message: "Fictional message", onEdit: () => undefined },
  onOpen: () => undefined,
};
void followUp;
const followUpRow: RecordFollowUpRowProps = {
  name: "Fictional Person",
  choices: [{ id: "bump", label: "Fictional choice", onSelect: async () => undefined, isSuggested: true }],
};
void followUpRow;
`;

try {
  mkdirSync(dirname(packageLink), { recursive: true });
  symlinkSync(root, packageLink, "dir");

  const typescript = join(root, "node_modules", ".bin", "tsc");
  for (const fixture of [
    { name: "esm", type: "module", source: "index.ts" },
    { name: "commonjs", type: "commonjs", source: "index.cts" },
  ]) {
    const directory = join(fixtureRoot, fixture.name);
    mkdirSync(directory, { recursive: true });
    writeFileSync(
      join(directory, "package.json"),
      `${JSON.stringify({ private: true, type: fixture.type }, null, 2)}\n`,
    );
    writeFileSync(join(directory, fixture.source), consumerSource);
    run(
      typescript,
      [
        "--noEmit",
        "--strict",
        "--skipLibCheck",
        "--target",
        "ES2022",
        "--module",
        "NodeNext",
        "--moduleResolution",
        "NodeNext",
        fixture.source,
      ],
      directory,
    );
  }

  writeFileSync(
    join(fixtureRoot, "runtime.mjs"),
    `import * as recruit from "@recruiteros/recruit-ui/recruit";\nif (!recruit.CandidateProfileDialog || !recruit.JobBriefChanges || !recruit.CandidateDecisionReasonSheet || !recruit.CandidatePipelineBoard) process.exit(1);\n` +
      `if (!recruit.ClientSearchPage || !recruit.ClientSearchConversation || !recruit.ClientSearchDelivery || !recruit.clientSearchThread || !recruit.clientSearchLabels) process.exit(1);\n` +
      `if (!recruit.CandidateSharedProfile || !recruit.CandidateSharedProfileSwitcher || !recruit.CandidateSharedProfileNotes || !recruit.candidateSharedProfileLabels || !recruit.CandidateShareDialog || !recruit.candidateShareDialogLabels) process.exit(1);\n` +
      `if (recruit.candidateShareLinkText("https://www.example.com/p/fictional/") !== "example.com/p/fictional") process.exit(1);\n` +
      // A search's conversation is put in order outside a client boundary too.
      `import { clientSearchThread } from "@recruiteros/recruit-ui/recruit/client-search-thread";\n` +
      `if (clientSearchThread({ turns: [{ id: "t2", createdAt: "2026-01-01T10:01:00Z" }, { id: "t1", createdAt: "2026-01-01T10:00:00Z" }] }).map((item) => item.turn.id).join() !== "t1,t2") process.exit(1);\n` +
      // A brief maps, and its changes and versions are worded, outside a client boundary too.
      `import { jobBriefChangeText, jobBriefVersionLabel, jobBriefView } from "@recruiteros/recruit-ui/recruit/job-brief-view";\nif (jobBriefView({ roleTitle: "Fictional role" }).title !== "Fictional role") process.exit(1);\n` +
      `if (jobBriefChangeText({ kind: "added", field: "must-have", item: "Fictional skill" }) !== "Added must-have: Fictional skill") process.exit(1);\n` +
      `if (jobBriefVersionLabel({ number: 2, current: false }) !== "v2 · Earlier") process.exit(1);\n` +
      // A touch is worded outside a client boundary too, and the barrel carries the three that draw it.
      `import { recordTouchTitle } from "@recruiteros/recruit-ui/recruit/record-touch";\n` +
      `if (recordTouchTitle({ channel: "email", direction: "in" }) !== "Email from them") process.exit(1);\n` +
      `if (!recruit.RecordTouchTimeline || !recruit.RecordActivityFields || !recruit.RecordFollowUpCard || !recruit.RecordFollowUpRow || recruit.emptyRecordActivity(new Date(0)).channel !== "call") process.exit(1);\n`,
  );
  writeFileSync(
    join(fixtureRoot, "runtime.cjs"),
    `const recruit = require("@recruiteros/recruit-ui/recruit");\nif (!recruit.CandidateProfileDialog || !recruit.JobBriefChanges || !recruit.CandidateDecisionReasonSheet || !recruit.CandidatePipelineBoard) process.exit(1);\n` +
      `if (!recruit.ClientSearchPage || !recruit.ClientSearchConversation || !recruit.ClientSearchDelivery || !recruit.clientSearchThread || !recruit.clientSearchLabels) process.exit(1);\n` +
      `if (!recruit.CandidateSharedProfile || !recruit.CandidateSharedProfileSwitcher || !recruit.CandidateSharedProfileNotes || !recruit.candidateSharedProfileLabels || !recruit.CandidateShareDialog || !recruit.candidateShareDialogLabels) process.exit(1);\n` +
      `if (recruit.candidateShareLinkText("https://www.example.com/p/fictional/") !== "example.com/p/fictional") process.exit(1);\n` +
      `const { clientSearchThread } = require("@recruiteros/recruit-ui/recruit/client-search-thread");\n` +
      `if (clientSearchThread({ turns: [{ id: "t2", createdAt: "2026-01-01T10:01:00Z" }, { id: "t1", createdAt: "2026-01-01T10:00:00Z" }] }).map((item) => item.turn.id).join() !== "t1,t2") process.exit(1);\n` +
      `const { jobBriefChangeText, jobBriefVersionLabel, jobBriefView } = require("@recruiteros/recruit-ui/recruit/job-brief-view");\nif (jobBriefView({ roleTitle: "Fictional role" }).title !== "Fictional role") process.exit(1);\n` +
      `if (jobBriefChangeText({ kind: "added", field: "must-have", item: "Fictional skill" }) !== "Added must-have: Fictional skill") process.exit(1);\n` +
      `if (jobBriefVersionLabel({ number: 2, current: false }) !== "v2 · Earlier") process.exit(1);\n` +
      `const { recordTouchTitle } = require("@recruiteros/recruit-ui/recruit/record-touch");\n` +
      `if (recordTouchTitle({ channel: "email", direction: "in" }) !== "Email from them") process.exit(1);\n` +
      `if (!recruit.RecordTouchTimeline || !recruit.RecordActivityFields || !recruit.RecordFollowUpCard || !recruit.RecordFollowUpRow || recruit.emptyRecordActivity(new Date(0)).channel !== "call") process.exit(1);\n`,
  );
  run(process.execPath, ["runtime.mjs"], fixtureRoot);
  run(process.execPath, ["runtime.cjs"], fixtureRoot);
} finally {
  rmSync(fixtureRoot, { recursive: true, force: true });
}

console.log("ESM and CommonJS package consumers resolve types and runtime exports");
