"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }



var _chunkMIEV24FVcjs = require('./chunk-MIEV24FV.cjs');



var _chunkD5BXTRVNcjs = require('./chunk-D5BXTRVN.cjs');


var _chunkX6GX3U3Xcjs = require('./chunk-X6GX3U3X.cjs');

// src/recruit/job-brief-card.tsx
var _alert = require('@epicbagel/saas-kit/primitives/alert');
var _button = require('@epicbagel/saas-kit/primitives/button');
var _card = require('@epicbagel/saas-kit/primitives/card');
var _collapsiblesection = require('@epicbagel/saas-kit/primitives/collapsible-section');
var _definitionlist = require('@epicbagel/saas-kit/primitives/definition-list');
var _editablelist = require('@epicbagel/saas-kit/primitives/editable-list');
var _emptystate = require('@epicbagel/saas-kit/primitives/empty-state');
var _eyebrow = require('@epicbagel/saas-kit/primitives/eyebrow');
var _heading = require('@epicbagel/saas-kit/primitives/heading');
var _icon = require('@epicbagel/saas-kit/primitives/icon');
var _interactivecard = require('@epicbagel/saas-kit/primitives/interactive-card');
var _list = require('@epicbagel/saas-kit/primitives/list');
var _richtext = require('@epicbagel/saas-kit/primitives/rich-text');
var _skeleton = require('@epicbagel/saas-kit/primitives/skeleton');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _statusbadge = require('@epicbagel/saas-kit/primitives/status-badge');
var _text = require('@epicbagel/saas-kit/primitives/text');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
var DEFAULT_LABELS = {
  processing: "Reading your document. The brief will fill in shortly.",
  processingTitle: "Reading your document",
  processingDescription: "The brief will fill in shortly.",
  showMore: () => "Full brief",
  showLess: "Show less",
  brief: "Brief",
  listMore: (hidden) => `+${hidden} more`,
  viewBrief: "View brief",
  hideBrief: "Hide",
  sectionMore: (hidden) => `Show ${hidden} more`,
  sectionLess: "Show fewer"
};
var RULE_KINDS = ["mustHaves", "niceToHaves", "redFlags"];
var NO_ITEMS = [];
var NO_FACTS = [];
var NO_SECTIONS = [];
var SENTIMENT = {
  mustHaves: "positive",
  niceToHaves: "warning",
  redFlags: "negative"
};
var ITEM_NAME = {
  mustHaves: "mustHaveItem",
  niceToHaves: "niceToHaveItem",
  redFlags: "redFlagItem"
};
var COLLAPSIBLE_TRIGGER = "gap-4 p-6.5 text-[length:inherit] data-[state=open]:pb-4";
var COLLAPSIBLE_BODY = "px-6.5 pb-6.5";
var SECTION_LABEL = "text-xs font-medium uppercase tracking-wider";
var EDITABLE_LIST = [
  "pointer-coarse:[&_button]:opacity-100",
  "pointer-coarse:[&_input]:min-h-[max(44px,2.75rem)]",
  _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGETS_WITHIN
].join(" ");
var EYEBROW = "inline-flex min-w-0 items-center gap-x-1.5";
var DESCRIPTION = "leading-[1.8]";
var QUIET_ROW = "justify-start gap-4 py-1";
var QUIET_VALUE = "max-w-none min-w-0 flex-1 text-left font-normal text-foreground";
var QUIET_LIST = "leading-snug [--rich-text-row:0.15em]";
var STRIP = "px-5 py-2.5";
var STRIP_ACTION = "inline-flex items-center gap-1";
function present(value) {
  return value != null && value !== false && value !== "";
}
function sectionRows(section) {
  return (_nullishCoalesce(_optionalChain([section, 'access', _ => _.facts, 'optionalAccess', _2 => _2.length]), () => ( 0))) + (_nullishCoalesce(_optionalChain([section, 'access', _3 => _3.items, 'optionalAccess', _4 => _4.length]), () => ( 0)));
}
function sectionShownItems(section) {
  const items = _nullishCoalesce(_optionalChain([section, 'access', _5 => _5.items, 'optionalAccess', _6 => _6.length]), () => ( 0));
  const count = section.previewCount;
  return typeof count === "number" && Number.isFinite(count) ? Math.min(items, Math.max(0, Math.floor(count))) : items;
}
function sectionOpenRows(section) {
  return (_nullishCoalesce(_optionalChain([section, 'access', _7 => _7.facts, 'optionalAccess', _8 => _8.length]), () => ( 0))) + sectionShownItems(section);
}
function versionBadges(version) {
  if (!version) return null;
  const secondary = _optionalChain([version, 'access', _9 => _9.secondaryLabel, 'optionalAccess', _10 => _10.trim, 'call', _11 => _11()]);
  return (
    // Phrasing content throughout, so it can sit in the collapsible's trigger.
    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
      _stack.Stack,
      {
        as: "span",
        "data-slot": "job-brief-version",
        "data-current": version.current ? "true" : "false",
        direction: "horizontal",
        gap: "xs",
        align: "center",
        children: [
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _statusbadge.StatusBadge, { as: "span", tone: version.current ? "success" : "neutral", children: _chunkMIEV24FVcjs.jobBriefVersionLabel.call(void 0, version) }),
          secondary ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _statusbadge.StatusBadge, { as: "span", tone: "neutral", children: secondary }) : null
        ]
      }
    )
  );
}
function BriefHeader({
  title,
  status,
  version,
  titleId,
  statusId,
  heading
}) {
  const as = heading ? "div" : "span";
  const hasStatus = present(status);
  return (
    // In the trigger the row takes the width the chevron leaves.
    /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as, direction: "horizontal", gap: "md", align: "start", justify: "between", grow: !heading, minWidth: "zero", children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as, grow: true, minWidth: "zero", children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { id: titleId, level: 3, as: _nullishCoalesce(heading, () => ( "span")), children: title }) }),
      version ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as, id: statusId, shrink: false, direction: "horizontal", gap: "xs", align: "center", children: [
        version,
        hasStatus ? status : null
      ] }) : hasStatus ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as, id: statusId, shrink: false, children: status }) : null
    ] })
  );
}
function BriefFacts({ facts, bordered }) {
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _definitionlist.DefinitionList, { variant: "divided", className: bordered ? "border-t" : void 0, children: facts.map((fact) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _definitionlist.DefinitionItem, { label: fact.label, children: fact.value }, fact.id)) });
}
function RuleList({
  kind,
  items,
  label,
  itemName,
  level,
  onRulesChange
}) {
  const [pending, save, sent] = _chunkX6GX3U3Xcjs.usePendingCall.call(void 0, onRulesChange);
  const shown = pending && sent ? sent[1] : items;
  if (!onRulesChange && shown.length === 0) return null;
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { "data-slot": "job-brief-rule-list", "data-kind": kind, "aria-busy": pending || void 0, gap: "none", children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _editablelist.EditableList,
    {
      label: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "span", { role: "heading", "aria-level": level, children: label }),
      itemName,
      sentiment: SENTIMENT[kind],
      items: [...shown],
      onChange: onRulesChange ? (next) => save(kind, next) : void 0,
      className: onRulesChange ? EDITABLE_LIST : void 0
    }
  ) });
}
function BriefSection({
  section,
  level,
  labels
}) {
  const facts = _nullishCoalesce(section.facts, () => ( NO_FACTS));
  const items = _nullishCoalesce(section.items, () => ( []));
  const [expanded, setExpanded] = _react.useState.call(void 0, false);
  const headingId = _react.useId.call(void 0, );
  const listId = _react.useId.call(void 0, );
  if (facts.length === 0 && items.length === 0) return null;
  const limit = sectionShownItems(section);
  const folds = items.length > limit;
  const shown = folds && !expanded ? items.slice(0, limit) : items;
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "job-brief-section", border: "top", paddingTop: "base", gap: "compact", children: [
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: `h${level}`, id: headingId, variant: "inherit", children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "caption", className: SECTION_LABEL, children: section.title }) }),
    facts.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, BriefFacts, { facts }) : null,
    shown.length > 0 ? (
      // The same kit bullet row, and spacing, a read-only EditableList uses
      // for the requirements: rows about 1.8em apart.
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
        _list.List,
        {
          id: listId,
          ordered: section.ordered,
          marker: section.ordered ? "decimal" : "none",
          spacing: "tight",
          textSize: "sm",
          children: shown.map((item, index) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _list.ListItem, { layout: section.ordered ? "plain" : "bullet", children: item }, index))
        }
      )
    ) : null,
    folds ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { direction: "horizontal", gap: "none", children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _button.Button,
      {
        type: "button",
        variant: "link-muted",
        size: "bare",
        align: "start",
        "aria-expanded": expanded,
        "aria-controls": shown.length > 0 ? listId : void 0,
        "aria-describedby": headingId,
        onClick: () => setExpanded(!expanded),
        className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
        children: expanded ? labels.sectionLess : labels.sectionMore(items.length - limit)
      }
    ) }) : null
  ] });
}
function JobBriefCard({
  presentation = "collapsible",
  title = _chunkMIEV24FVcjs.jobBriefLabels.title,
  titleLevel = 2,
  status,
  version,
  description,
  facts = NO_FACTS,
  mustHaves = NO_ITEMS,
  niceToHaves = NO_ITEMS,
  redFlags = NO_ITEMS,
  rules = RULE_KINDS,
  onRulesChange,
  sections = NO_SECTIONS,
  footer,
  processing = false,
  loading = false,
  open,
  defaultOpen = false,
  onOpenChange,
  previewCount = 3,
  hideTitle = false,
  summary,
  collapsed,
  defaultCollapsed,
  onCollapsedChange,
  empty = { title: "No brief yet" },
  ruleLabels,
  labels,
  ...props
}) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const ruleText = { ..._chunkMIEV24FVcjs.jobBriefLabels, ...ruleLabels };
  const titleId = _react.useId.call(void 0, );
  const statusId = _react.useId.call(void 0, );
  const bodyId = _react.useId.call(void 0, );
  const versionStatus = versionBadges(version);
  const labelledBy = versionStatus || present(status) ? `${titleId} ${statusId}` : titleId;
  const header = (heading2) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    BriefHeader,
    {
      title,
      status,
      version: versionStatus,
      titleId,
      statusId,
      heading: heading2
    }
  );
  const [openState, setOpenState] = _react.useState.call(void 0, defaultOpen);
  const expanded = _nullishCoalesce(open, () => ( openState));
  const setExpanded = (next) => {
    if (open === void 0) setOpenState(next);
    _optionalChain([onOpenChange, 'optionalCall', _12 => _12(next)]);
  };
  const [collapsedState, setCollapsedState] = _react.useState.call(void 0, _nullishCoalesce(defaultCollapsed, () => ( false)));
  const setCollapsed = (next) => {
    if (collapsed === void 0) setCollapsedState(next);
    _optionalChain([onCollapsedChange, 'optionalCall', _13 => _13(next)]);
  };
  const stripRef = _react.useRef.call(void 0, null);
  const toggleRef = _react.useRef.call(void 0, null);
  const focusAfter = _react.useRef.call(void 0, null);
  const shownCollapsed = _nullishCoalesce(collapsed, () => ( collapsedState));
  _react.useEffect.call(void 0, () => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    _optionalChain([(target === "strip" ? stripRef.current : toggleRef.current), 'optionalAccess', _14 => _14.focus, 'call', _15 => _15({ preventScroll: true })]);
  }, [shownCollapsed]);
  const lists = { mustHaves, niceToHaves, redFlags };
  const shownRules = rules.filter((kind, index) => RULE_KINDS.includes(kind) && rules.indexOf(kind) === index);
  const editable = onRulesChange != null;
  const subLevel = presentation === "collapsible" ? titleLevel : titleLevel + 1;
  const hasDescription = present(description);
  const hasContent = hasDescription || facts.length > 0 || shownRules.some((kind) => lists[kind].length > 0) || sections.some((section) => sectionRows(section) > 0);
  const state = hasContent ? "content" : loading ? "loading" : editable ? "content" : processing ? "processing" : "empty";
  const blank = state === "loading" ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "job-brief-loading", "aria-busy": true, gap: "sm", children: [
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _skeleton.Skeleton, { preset: "line-full" }),
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _skeleton.Skeleton, { preset: "line-wide" }),
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _skeleton.Skeleton, { preset: "row-compact" }),
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _skeleton.Skeleton, { preset: "row-compact" })
  ] }) : state === "processing" ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _emptystate.EmptyState,
    {
      variant: "empty",
      size: "inline",
      icon: _lucidereact.Loader2,
      iconMotion: "spin",
      title: text.processingTitle,
      description: text.processingDescription
    }
  ) : state === "empty" ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _emptystate.EmptyState,
    {
      variant: "empty",
      size: "inline",
      icon: _lucidereact.FileText,
      title: empty.title,
      description: _nullishCoalesce(empty.description, () => ( ""))
    }
  ) : null;
  const notice = processing ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _alert.Alert, { children: [
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.Loader2, size: "sm", spin: true }),
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _alert.AlertDescription, { children: text.processing })
  ] }) : null;
  const ruleList = (kind, items, canEdit) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    RuleList,
    {
      kind,
      items,
      label: ruleText[kind],
      itemName: ruleText[ITEM_NAME[kind]],
      level: subLevel,
      onRulesChange: canEdit ? onRulesChange : void 0
    },
    kind
  );
  const fullBody = /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
    notice,
    hasDescription ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "div", variant: "caption", children: description }) : null,
    facts.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, BriefFacts, { facts, bordered: true }) : null,
    shownRules.map((kind) => ruleList(kind, lists[kind], editable)),
    sections.map((section) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0, BriefSection, { section, level: subLevel, labels: text }, section.id))
  ] });
  if (presentation === "collapsible") {
    return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _stack.Stack,
      {
        as: "section",
        "data-slot": "job-brief-card",
        "data-presentation": "collapsible",
        "aria-labelledby": labelledBy,
        gap: "none",
        ...props,
        children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _card.Card, { children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
          _collapsiblesection.CollapsibleSection,
          {
            title: header(),
            open,
            defaultOpen,
            onOpenChange,
            density: "roomy",
            divided: false,
            inset: "none",
            triggerClassName: COLLAPSIBLE_TRIGGER,
            contentClassName: COLLAPSIBLE_BODY,
            children: [
              _nullishCoalesce(blank, () => ( fullBody)),
              state === "loading" ? null : footer
            ]
          }
        ) })
      }
    );
  }
  const count = Math.max(0, Math.floor(previewCount));
  const first = _nullishCoalesce(shownRules.find((kind) => lists[kind].length > 0), () => ( shownRules[0]));
  const hidden = Math.max(0, facts.length - count) + shownRules.reduce(
    (sum, kind) => sum + (kind === first ? Math.max(0, lists[kind].length - count) : lists[kind].length),
    0
  ) + // Opening shows a long section's first items; the rest stay behind its own toggle.
  sections.reduce((sum, section) => sum + sectionOpenRows(section), 0);
  const hasToggle = state === "content" && (hidden > 0 || editable);
  const full = !hasToggle || expanded;
  const previewFacts = count > 0 ? facts.slice(0, count) : NO_FACTS;
  const previewList = count > 0 && first && lists[first].length > 0 ? lists[first].slice(0, count) : NO_ITEMS;
  const hasPreviewRows = previewFacts.length > 0 || previewList.length > 0;
  const hasBody = full || notice !== null || hasDescription || hasPreviewRows;
  const canCollapse = collapsed !== void 0 || defaultCollapsed !== void 0 || onCollapsedChange != null;
  const isCollapsed = canCollapse && state === "content" && (_nullishCoalesce(collapsed, () => ( collapsedState)));
  const versionId = `${statusId}-version`;
  const parts = version ? _chunkMIEV24FVcjs.jobBriefVersionParts.call(void 0, version) : void 0;
  const secondary = _optionalChain([version, 'optionalAccess', _16 => _16.secondaryLabel, 'optionalAccess', _17 => _17.trim, 'call', _18 => _18()]);
  const dot = /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", "aria-hidden": true, children: "\xB7" });
  const eyebrow = /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _eyebrow.Eyebrow, { as: "span", size: "sm", "data-slot": "job-brief-eyebrow", className: EYEBROW, children: [
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", tone: "primary", children: text.brief }),
    version && parts ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "span", variant: "inherit", "data-slot": "job-brief-version", "data-current": version.current ? "true" : "false", className: EYEBROW, children: [
      /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "span", variant: "inherit", id: versionId, className: "sr-only", children: [
        _chunkMIEV24FVcjs.jobBriefVersionLabel.call(void 0, version),
        secondary ? ` ${secondary}` : ""
      ] }),
      parts.label ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
        dot,
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", tone: "primary", "aria-hidden": true, children: parts.label })
      ] }) : /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
        parts.number ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
          dot,
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", tone: "primary", "aria-hidden": true, children: parts.number })
        ] }) : null,
        parts.mark ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
          dot,
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", "aria-hidden": true, children: parts.mark })
        ] }) : null
      ] }),
      secondary ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
        dot,
        /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", "aria-hidden": true, children: secondary })
      ] }) : null
    ] }) : null
  ] });
  const heading = /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _heading.Heading, { id: titleId, level: 3, as: `h${titleLevel}`, visuallyHidden: hideTitle || isCollapsed, children: title });
  const named = [titleId, version ? versionId : null, present(status) ? statusId : null].filter(Boolean).join(" ");
  if (isCollapsed) {
    return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
      _stack.Stack,
      {
        as: "section",
        "data-slot": "job-brief-card",
        "data-presentation": "preview",
        "data-state": "collapsed",
        "aria-labelledby": named,
        gap: "none",
        ...props,
        children: [
          heading,
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _interactivecard.InteractiveCard,
            {
              ref: stripRef,
              "data-slot": "card",
              display: "block",
              padding: "row",
              radius: "lg",
              borderWidth: "thin",
              surface: "subtle",
              "aria-expanded": false,
              onClick: () => {
                focusAfter.current = "card";
                setCollapsed(false);
              },
              className: STRIP,
              children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "span", direction: "horizontal", gap: "md", align: "center", children: [
                /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { as: "span", direction: "horizontal", gap: "sm", align: "center", shrink: false, children: [
                  eyebrow,
                  present(status) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as: "span", id: statusId, shrink: false, children: status }) : null
                ] }),
                present(summary) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", size: "sm", leading: "snug", truncate: true, grow: true, minWidth: "zero", "data-slot": "job-brief-summary", children: summary }) : /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { as: "span", grow: true }),
                /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _text.Text, { as: "span", size: "sm", leading: "snug", tone: "primary", weight: "medium", shrink: false, className: STRIP_ACTION, children: [
                  text.viewBrief,
                  /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ChevronDown, size: "xs" })
                ] })
              ] })
            }
          )
        ]
      }
    );
  }
  const quietFact = (fact) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _definitionlist.DefinitionItem, { label: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, QuietLabel, { children: fact.label }), className: QUIET_ROW, valueClassName: QUIET_VALUE, children: fact.value }, fact.id);
  const previewRows = hasPreviewRows ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _definitionlist.DefinitionList, { variant: "plain", "data-slot": "job-brief-preview", children: [
    previewFacts.map(quietFact),
    first && previewList.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _definitionlist.DefinitionItem, { label: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, QuietLabel, { children: ruleText[first] }), className: QUIET_ROW, valueClassName: QUIET_VALUE, children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { "data-slot": "job-brief-rule-list", "data-kind": first, gap: "none", children: [
      /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _richtext.RichText, { variant: "prose", size: "sm", className: QUIET_LIST, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "ul", { children: previewList.map((item, index) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0, "li", { children: item }, index)) }) }),
      lists[first].length > previewList.length ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "caption", leading: "snug", className: "pt-1 pl-[1.625em]", children: text.listMore(lists[first].length - previewList.length) }) : null
    ] }) }) : null
  ] }) : null;
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _stack.Stack,
    {
      as: "section",
      "data-slot": "job-brief-card",
      "data-presentation": "preview",
      "data-state": full && hasToggle ? "full" : "card",
      "aria-labelledby": named,
      gap: "none",
      ...props,
      children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _card.Card, { padding: "md", surface: "muted", children: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "md", children: [
        /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "md", align: "center", justify: "between", children: [
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "sm", align: "center", minWidth: "zero", children: [
            eyebrow,
            present(status) ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { id: statusId, shrink: false, children: status }) : null
          ] }),
          hasToggle || canCollapse ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { direction: "horizontal", gap: "md", align: "center", shrink: false, children: [
            canCollapse && state === "content" ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
              _button.Button,
              {
                type: "button",
                variant: "link-muted",
                size: "bare",
                onClick: () => {
                  focusAfter.current = "strip";
                  setCollapsed(true);
                },
                className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
                children: [
                  text.hideBrief,
                  /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: _lucidereact.ChevronUp, size: "xs" })
                ]
              }
            ) : null,
            hasToggle ? /* @__PURE__ */ _jsxruntime.jsxs.call(void 0,
              _button.Button,
              {
                ref: toggleRef,
                type: "button",
                variant: "link",
                size: "bare",
                "aria-expanded": expanded,
                "aria-controls": expanded ? bodyId : void 0,
                onClick: () => setExpanded(!expanded),
                className: _chunkD5BXTRVNcjs.COARSE_POINTER_TOUCH_TARGET,
                children: [
                  expanded ? text.showLess : text.showMore(hidden),
                  /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _icon.Icon, { icon: expanded ? _lucidereact.ChevronUp : _lucidereact.ChevronRight, size: "xs" })
                ]
              }
            ) : null
          ] }) : null
        ] }),
        heading,
        _nullishCoalesce(blank, () => ( (hasBody ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { id: bodyId, gap: "md", children: full ? (
          // The whole brief, its facts set as the closed card sets them.
          /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
            notice,
            hasDescription ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "div", variant: "caption", className: DESCRIPTION, children: description }) : null,
            facts.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { border: hasDescription ? "top" : "none", paddingTop: hasDescription ? "base" : "none", gap: "none", children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _definitionlist.DefinitionList, { variant: "plain", children: facts.map(quietFact) }) }) : null,
            shownRules.map((kind) => ruleList(kind, lists[kind], editable)),
            sections.map((section) => /* @__PURE__ */ _jsxruntime.jsx.call(void 0, BriefSection, { section, level: subLevel, labels: text }, section.id))
          ] })
        ) : /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _jsxruntime.Fragment, { children: [
          notice,
          hasDescription ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "div", variant: "caption", className: DESCRIPTION, lineClamp: 2, children: description }) : null,
          previewRows ? hasDescription ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { border: "top", paddingTop: "base", gap: "none", children: previewRows }) : previewRows : null
        ] }) }) : null))),
        state === "loading" ? null : footer
      ] }) })
    }
  );
}
function QuietLabel({ children }) {
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _text.Text, { as: "span", variant: "inherit", className: "inline-block w-24", children });
}



exports.JobBriefCard = JobBriefCard;
