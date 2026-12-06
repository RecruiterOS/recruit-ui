"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@epicbagel/saas-kit/primitives/avatar";

export interface CompanyLogoProps {
  name: string;
  /** Company website, used only when lookupByDomain is enabled. */
  website?: string | null;
  /** Try the recorded domain at ReplyNodes and Google when a stored logo is unavailable. */
  lookupByDomain?: boolean;
  /** Keep false for a workspace brand that should retain its own colours. */
  monochrome?: boolean;
  logoUrl?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  square?: boolean;
  alt?: string;
}

export function companyDomain(website?: string | null): string | null {
  if (!website?.trim()) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(website) ? website : `https://${website.trim()}`);
    const domain = url.hostname.toLowerCase().replace(/^www\./, "");
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port
      || !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(domain)
      || /\.(localhost|local|internal|test|invalid)$/i.test(domain)) return null;
    return domain;
  } catch { return null; }
}

/** Use only recorded domains; guessing `name.com` can brand the wrong company. */
export function companyLogoSources(website?: string | null, logoUrl?: string | null, lookupByDomain = false): string[] {
  const domain = lookupByDomain ? companyDomain(website) : null;
  const recorded = logoUrl?.trim();
  const explicit = recorded && (/^https?:\/\//i.test(recorded) || /^\/(?!\/)[^\\]*$/.test(recorded)) ? [recorded] : [];
  return [...new Set([
    ...explicit,
    ...(domain ? [
      `https://img.replynodes.com/${encodeURIComponent(domain)}`,
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`,
    ] : []),
  ])];
}

function CompanyLogoImage({ name, size = "xs", square = true, monochrome = true, alt, logoUrl: propsLogoUrl, sources }: CompanyLogoProps & { sources: string[] }) {
  const [index, setIndex] = useState(0);
  const src = sources[index];
  const tryNext = () => setIndex(current => current === index ? current + 1 : current);
  const padding = { xs: "p-1", sm: "p-1", md: "p-1.5", lg: "p-1.5", xl: "p-2" }[size];
  return (
    <Avatar size={size} shape={square ? "square" : "circle"} border className={monochrome ? "bg-white grayscale" : undefined}>
      {src && <AvatarImage key={src} src={src} alt={alt ?? `${name} logo`} fit="contain" referrerPolicy="no-referrer"
        className={padding}
        onLoad={event => {
          // A tiny provider icon can load successfully. Try the next source for a
          // sharper image, while keeping a usable recorded logo at any size.
          if (src !== propsLogoUrl?.trim() && index < sources.length - 1 && event.currentTarget.naturalWidth < 32) tryNext();
        }}
        onLoadingStatusChange={status => { if (status === "error") tryNext(); }} />}
      <AvatarFallback shape={square ? "square" : "circle"} textSize="micro">
        {name.trim()[0]?.toUpperCase() ?? "?"}
      </AvatarFallback>
    </Avatar>
  );
}

/** A fresh company/source list resets the fallback state without an effect. */
export function CompanyLogo(props: CompanyLogoProps) {
  const sources = companyLogoSources(props.website, props.logoUrl, props.lookupByDomain);
  return <CompanyLogoImage key={JSON.stringify([props.name, sources])} {...props} sources={sources} />;
}
