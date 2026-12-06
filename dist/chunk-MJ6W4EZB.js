// src/recruit/company-logo.tsx
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@epicbagel/saas-kit/primitives/avatar";
import { jsx, jsxs } from "react/jsx-runtime";
function companyDomain(website) {
  if (!website?.trim()) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(website) ? website : `https://${website.trim()}`);
    const domain = url.hostname.toLowerCase().replace(/^www\./, "");
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port || !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(domain) || /\.(localhost|local|internal|test|invalid)$/i.test(domain)) return null;
    return domain;
  } catch {
    return null;
  }
}
function companyLogoSources(website, logoUrl, lookupByDomain = false) {
  const domain = lookupByDomain ? companyDomain(website) : null;
  const recorded = logoUrl?.trim();
  const explicit = recorded && (/^https?:\/\//i.test(recorded) || /^\/(?!\/)[^\\]*$/.test(recorded)) ? [recorded] : [];
  return [.../* @__PURE__ */ new Set([
    ...explicit,
    ...domain ? [
      `https://img.replynodes.com/${encodeURIComponent(domain)}`,
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`
    ] : []
  ])];
}
function CompanyLogoImage({ name, size = "xs", square = true, monochrome = true, alt, logoUrl: propsLogoUrl, sources }) {
  const [index, setIndex] = useState(0);
  const src = sources[index];
  const tryNext = () => setIndex((current) => current === index ? current + 1 : current);
  const padding = { xs: "p-1", sm: "p-1", md: "p-1.5", lg: "p-1.5", xl: "p-2" }[size];
  return /* @__PURE__ */ jsxs(Avatar, { size, shape: square ? "square" : "circle", border: true, className: monochrome ? "bg-white grayscale" : void 0, children: [
    src && /* @__PURE__ */ jsx(
      AvatarImage,
      {
        src,
        alt: alt ?? `${name} logo`,
        fit: "contain",
        referrerPolicy: "no-referrer",
        className: padding,
        onLoad: (event) => {
          if (src !== propsLogoUrl?.trim() && index < sources.length - 1 && event.currentTarget.naturalWidth < 32) tryNext();
        },
        onLoadingStatusChange: (status) => {
          if (status === "error") tryNext();
        }
      },
      src
    ),
    /* @__PURE__ */ jsx(AvatarFallback, { shape: square ? "square" : "circle", textSize: "micro", children: name.trim()[0]?.toUpperCase() ?? "?" })
  ] });
}
function CompanyLogo(props) {
  const sources = companyLogoSources(props.website, props.logoUrl, props.lookupByDomain);
  return /* @__PURE__ */ jsx(CompanyLogoImage, { ...props, sources }, JSON.stringify([props.name, sources]));
}

export {
  companyDomain,
  companyLogoSources,
  CompanyLogo
};
