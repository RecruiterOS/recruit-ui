"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

var _chunkHP7KPJZIcjs = require('./chunk-HP7KPJZI.cjs');



var _chunkJE6HIB6Xcjs = require('./chunk-JE6HIB6X.cjs');


var _chunkQXVSO5XPcjs = require('./chunk-QXVSO5XP.cjs');


var _chunkZYMQ5ZY5cjs = require('./chunk-ZYMQ5ZY5.cjs');


var _chunkMIEV24FVcjs = require('./chunk-MIEV24FV.cjs');

// src/recruit/client-search-conversation.tsx



var _chat = require('@epicbagel/saas-kit/primitives/chat');
var _emptystate = require('@epicbagel/saas-kit/primitives/empty-state');
var _flexitem = require('@epicbagel/saas-kit/primitives/flex-item');
var _stack = require('@epicbagel/saas-kit/primitives/stack');
var _lucidereact = require('lucide-react');
var _react = require('react');
var _jsxruntime = require('react/jsx-runtime');
var DEFAULT_MAX_FILES = 5;
function ClientSearchConversation({
  thread,
  agentName,
  awaitingReply = false,
  suggestedReplies,
  onReply,
  maxFiles = DEFAULT_MAX_FILES,
  readOnly = false,
  onDecide,
  reasonOptional,
  reasonSuggestions,
  briefOptions,
  markdownComponents,
  chat,
  labels,
  decisionLabels,
  traceLabels,
  blockerLabels,
  ...props
}) {
  const text = { ..._chunkJE6HIB6Xcjs.clientSearchLabels, ...labels };
  const [staged, setStaged] = _react.useState.call(void 0, []);
  const [sending, setSending] = _react.useState.call(void 0, false);
  const [failure, setFailure] = _react.useState.call(void 0, null);
  const [notice, setNotice] = _react.useState.call(void 0, null);
  const fileIds = _react.useRef.call(void 0, 0);
  const reply = readOnly ? void 0 : onReply;
  const fileLimit = Math.max(0, Math.floor(maxFiles));
  const lastReply = thread.reduce((last, item, index) => item.kind === "turn" && item.turn.from === "client" ? index : last, -1);
  const openBlocker = reply ? thread.reduce((open, item, index) => item.kind === "blocker" && index > lastReply ? item.blocker : open, null) : null;
  let pickOption;
  const messages = thread.map((item) => {
    if (item.kind === "turn") {
      const { turn } = item;
      return {
        id: turn.id,
        role: turn.from === "client" ? "user" : "assistant",
        createdAt: turn.createdAt,
        text: turn.body,
        attachments: (_nullishCoalesce(turn.files, () => ( []))).map((name, index) => ({ id: `${turn.id}-${index}`, name })),
        author: turn.from === "agency" ? { id: "agency", name: agentName } : void 0
      };
    }
    if (item.kind === "brief") {
      const { version, current } = item;
      return {
        id: `brief-${version.revision}`,
        role: "assistant",
        width: "full",
        createdAt: version.createdAt,
        // A card is not a reply: it takes none of a reply's actions.
        actions: false,
        content: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
          _chunkZYMQ5ZY5cjs.JobBriefCard,
          {
            ..._chunkMIEV24FVcjs.jobBriefView.call(void 0, version.brief, { ...briefOptions, current }),
            presentation: "preview",
            version: { number: version.revision, current }
          }
        )
      };
    }
    if (item.kind === "blocker") {
      const { blocker } = item;
      const options = [blocker.recommended, ..._nullishCoalesce(blocker.alternatives, () => ( []))];
      const open = blocker === openBlocker;
      return {
        id: `blocker-${blocker.id}`,
        role: "assistant",
        width: "full",
        createdAt: blocker.reportedAt,
        actions: false,
        content: /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _stack.Stack, { gap: "md", children: [
          blocker.runSteps && blocker.runSteps.length > 0 ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _chunkQXVSO5XPcjs.SourcingTrace,
            {
              steps: blocker.runSteps,
              agentName,
              summary: blocker.runSummary,
              labels: traceLabels,
              markdownComponents
            }
          ) : null,
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _chunkHP7KPJZIcjs.SourcingBlockerCard,
            {
              headline: blocker.headline,
              resolution: blocker.resolved != null && blocker.resolved !== false && blocker.resolved !== "" ? { label: blocker.resolved } : void 0,
              requirement: blocker.requirement,
              reason: blocker.reason,
              recommended: blocker.recommended,
              alternatives: blocker.alternatives,
              held: awaitingReply || sending,
              onPick: open ? (picked) => {
                const option = options.find((candidate) => candidate.id === picked.id);
                return option ? _optionalChain([pickOption, 'optionalCall', _ => _(option)]) : void 0;
              } : void 0,
              labels: blockerLabels
            }
          )
        ] })
      };
    }
    const { delivery } = item;
    return {
      id: `delivery-${delivery.id}`,
      role: "assistant",
      width: "full",
      createdAt: delivery.deliveredAt,
      actions: false,
      content: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
        _chunkJE6HIB6Xcjs.ClientSearchDelivery,
        {
          title: delivery.title,
          description: delivery.description,
          people: delivery.people,
          runSteps: delivery.runSteps,
          agentName,
          onDecide,
          reasonOptional,
          reasonSuggestions,
          readOnly,
          markdownComponents,
          labels,
          decisionLabels,
          traceLabels
        }
      )
    };
  });
  if (!reply) {
    return /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _stack.Stack,
      {
        "data-slot": "client-search-conversation",
        "data-read-only": true,
        gap: "none",
        grow: true,
        height: "full",
        minHeight: "zero",
        ...props,
        children: messages.length === 0 && !awaitingReply ? /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
          _emptystate.EmptyState,
          {
            variant: "empty",
            size: "md",
            icon: _lucidereact.MessagesSquare,
            title: text.conversationEmpty.title,
            description: _nullishCoalesce(text.conversationEmpty.description, () => ( ""))
          }
        ) : (
          // The thread fills what the page leaves it and scrolls there.
          /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _flexitem.FlexItem, { grow: true, minHeight: "zero", children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
            _chat.ChatThread,
            {
              messages,
              pending: awaitingReply,
              pendingLabel: text.reading,
              appearance: "workspace",
              maxHeight: "none",
              markdownComponents: _nullishCoalesce(_optionalChain([chat, 'optionalAccess', _2 => _2.markdownComponents]), () => ( markdownComponents)),
              onOpenAttachment: _optionalChain([chat, 'optionalAccess', _3 => _3.onOpenAttachment]),
              attachmentAction: _optionalChain([chat, 'optionalAccess', _4 => _4.attachmentAction]),
              messageActions: _optionalChain([chat, 'optionalAccess', _5 => _5.messageActions]),
              scrollButtonLabel: _optionalChain([chat, 'optionalAccess', _6 => _6.scrollButtonLabel]),
              uploadingLabel: _optionalChain([chat, 'optionalAccess', _7 => _7.uploadingLabel]),
              footer: _optionalChain([chat, 'optionalAccess', _8 => _8.threadFooter])
            }
          ) })
        )
      }
    );
  }
  const send = async (words, attachments = []) => {
    const sent = staged.filter((entry) => attachments.some((attachment) => attachment.id === entry.id));
    setFailure(null);
    setNotice(null);
    setSending(true);
    try {
      await reply(words, sent.map((entry) => entry.file));
      setStaged((now) => now.filter((entry) => !sent.includes(entry)));
    } catch (cause) {
      setFailure({ cause });
      throw cause;
    } finally {
      setSending(false);
    }
  };
  pickOption = (option) => send(_nullishCoalesce(option.reply, () => ( option.label))).catch(() => void 0);
  const stage = (files) => {
    const added = files.map((file) => ({ id: `file-${++fileIds.current}`, file }));
    setStaged((now) => [...now, ...added].slice(0, fileLimit));
    setNotice(staged.length + files.length > fileLimit ? text.tooManyFiles(fileLimit) : null);
    setFailure(null);
  };
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _stack.Stack, { "data-slot": "client-search-conversation", gap: "none", grow: true, height: "full", minHeight: "zero", ...props, children: /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
    _chat.Chat,
    {
      mobileCompactComposer: true,
      markdownComponents,
      ...chat,
      layout: "workspace",
      messages,
      onSend: send,
      onSendError: () => void 0,
      pending: awaitingReply || sending,
      pendingLabel: sending ? text.sending : text.reading,
      error: failure ? text.failed(failure.cause) : notice,
      placeholder: text.replyPlaceholder,
      activePlaceholder: text.replyPlaceholder,
      replySuggestions: openBlocker ? void 0 : suggestedReplies,
      attachments: staged.map(({ id, file }) => ({
        id,
        name: file.name,
        size: file.size,
        mediaType: file.type || void 0
      })),
      onFilesSelected: fileLimit > 0 ? stage : void 0,
      onRemoveAttachment: (attachment) => {
        setStaged((now) => now.filter((entry) => entry.id !== attachment.id));
        setNotice(null);
      }
    }
  ) });
}



exports.ClientSearchConversation = ClientSearchConversation;
