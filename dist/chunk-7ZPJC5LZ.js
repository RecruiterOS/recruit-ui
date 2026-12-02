import {
  COARSE_POINTER_TOUCH_TARGET
} from "./chunk-YKEE5RQG.js";

// src/recruit/lead-header.tsx
import { Anchor } from "@epicbagel/saas-kit/primitives/anchor";
import { Badge } from "@epicbagel/saas-kit/primitives/badge";
import { CopyButton } from "@epicbagel/saas-kit/primitives/copy-button";
import { FlexItem } from "@epicbagel/saas-kit/primitives/flex-item";
import { Heading } from "@epicbagel/saas-kit/primitives/heading";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { Text } from "@epicbagel/saas-kit/primitives/text";
import { Ban, ExternalLink } from "lucide-react";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var CHANNEL_LABELS = {
  group: "Contact",
  copy: (label) => `Copy ${label}`,
  copied: (label) => `Copied ${label}`,
  copyFailed: (label) => `Couldn't copy ${label}. Select it to copy it by hand.`
};
var isWebLink = (href) => /^https?:\/\//i.test(href);
function shown(node) {
  return node != null && node !== false && node !== "";
}
function LeadContactChannels({ channels, labels, ...props }) {
  const text = { ...CHANNEL_LABELS, ...labels };
  const [said, setSaid] = useState(null);
  if (channels.length === 0) return null;
  return /* @__PURE__ */ jsxs(Stack, { "data-slot": "lead-contact-channels", gap: "none", ...props, children: [
    /* @__PURE__ */ jsx(Stack, { as: "ul", "aria-label": text.group, gap: "xs", children: channels.map((channel, index) => {
      const external = channel.external ?? (channel.href ? isWebLink(channel.href) : false);
      const value = shown(channel.value) ? channel.value : channel.label;
      return /* @__PURE__ */ jsxs(
        Stack,
        {
          as: "li",
          "data-channel": channel.kind,
          direction: "horizontal",
          gap: "sm",
          align: "center",
          minWidth: "zero",
          children: [
            /* @__PURE__ */ jsx(Icon, { icon: channel.icon, size: "sm", tone: "muted" }),
            /* @__PURE__ */ jsx(FlexItem, { grow: true, minWidth: "zero", children: channel.href ? /* @__PURE__ */ jsxs(
              Anchor,
              {
                href: channel.href,
                variant: "text",
                size: "sm",
                display: "inline-flex",
                title: channel.label,
                className: `max-w-full items-center ${COARSE_POINTER_TOUCH_TARGET}`,
                ...external ? { target: "_blank", rel: "noopener noreferrer" } : {},
                onClick: (event) => event.stopPropagation(),
                children: [
                  /* @__PURE__ */ jsx("span", { className: "sr-only", children: `${channel.label}: ` }),
                  /* @__PURE__ */ jsx(Text, { as: "span", variant: "inherit", truncate: true, minWidth: "zero", children: value })
                ]
              }
            ) : /* @__PURE__ */ jsxs(Text, { as: "span", display: "block", size: "sm", truncate: true, children: [
              /* @__PURE__ */ jsx("span", { className: "sr-only", children: `${channel.label}: ` }),
              value
            ] }) }),
            channel.copyText ? /* @__PURE__ */ jsx(
              CopyButton,
              {
                text: channel.copyText,
                size: "icon-sm",
                variant: "ghost",
                shrink: true,
                "aria-label": text.copy(channel.label),
                title: text.copy(channel.label),
                className: COARSE_POINTER_TOUCH_TARGET,
                onCopied: (success) => setSaid((current) => ({
                  words: success ? text.copied(channel.label) : text.copyFailed(channel.label),
                  count: (current?.count ?? 0) + 1
                }))
              }
            ) : null
          ]
        },
        `${index}:${channel.kind}`
      );
    }) }),
    /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: said ? /* @__PURE__ */ jsx("span", { children: said.words }, said.count) : null })
  ] });
}
var HEADER_LABELS = {
  jobPost: "Job post",
  contact: "Hiring contact",
  channels: {}
};
function LeadHeader({
  company,
  logo,
  jobTitle,
  jobPostUrl,
  source,
  status,
  restriction,
  contact,
  channels = [],
  actions,
  titleLevel = 2,
  labels,
  ...props
}) {
  const text = { ...HEADER_LABELS, ...labels };
  const restricted = shown(restriction);
  const hasRole = shown(jobTitle) || Boolean(jobPostUrl);
  return /* @__PURE__ */ jsxs(
    Stack,
    {
      as: "header",
      "data-slot": "lead-header",
      "data-restricted": restricted || void 0,
      gap: "md",
      ...props,
      children: [
        /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "md", align: "start", children: [
          logo,
          /* @__PURE__ */ jsxs(FlexItem, { grow: true, minWidth: "zero", children: [
            /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "sm", align: "center", wrap: true, children: [
              /* @__PURE__ */ jsx(Heading, { level: 3, as: `h${titleLevel}`, children: company }),
              status,
              restricted ? /* @__PURE__ */ jsxs(Badge, { as: "span", variant: "destructive", size: "compact", gap: "xs", children: [
                /* @__PURE__ */ jsx(Icon, { icon: Ban, size: "xs" }),
                restriction
              ] }) : null
            ] }),
            hasRole ? /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "sm", align: "center", wrap: true, marginTop: "xs", children: [
              shown(jobTitle) ? /* @__PURE__ */ jsx(Text, { as: "span", size: "sm", children: jobTitle }) : null,
              jobPostUrl ? /* @__PURE__ */ jsxs(
                Anchor,
                {
                  href: jobPostUrl,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  variant: "text",
                  size: "sm",
                  display: "inline-flex",
                  className: `items-center gap-1 ${COARSE_POINTER_TOUCH_TARGET}`,
                  children: [
                    text.jobPost,
                    /* @__PURE__ */ jsx(Icon, { icon: ExternalLink, size: "xs" })
                  ]
                }
              ) : null
            ] }) : null,
            shown(source) ? /* @__PURE__ */ jsx(Text, { size: "xs", tone: "muted", marginTop: "xs", children: source }) : null
          ] }),
          shown(actions) ? /* @__PURE__ */ jsx(Stack, { direction: "horizontal", gap: "sm", align: "center", shrink: false, children: actions }) : null
        ] }),
        contact ? /* @__PURE__ */ jsxs(Stack, { "data-slot": "lead-header-contact", gap: "sm", surface: "muted", radius: "lg", padding: "compact", children: [
          /* @__PURE__ */ jsx(Text, { as: "p", variant: "eyebrow", children: text.contact }),
          /* @__PURE__ */ jsxs(Stack, { direction: "horizontal", gap: "compact", align: "start", children: [
            contact.avatar,
            /* @__PURE__ */ jsxs(FlexItem, { grow: true, minWidth: "zero", children: [
              /* @__PURE__ */ jsx(Text, { weight: "medium", children: contact.name }),
              shown(contact.title) ? /* @__PURE__ */ jsx(Text, { size: "sm", tone: "muted", children: contact.title }) : null,
              channels.length > 0 ? /* @__PURE__ */ jsx(LeadContactChannels, { channels, labels: text.channels, className: "mt-2" }) : null
            ] })
          ] })
        ] }) : channels.length > 0 ? /* @__PURE__ */ jsx(LeadContactChannels, { channels, labels: text.channels }) : null
      ]
    }
  );
}

export {
  LeadContactChannels,
  LeadHeader
};
