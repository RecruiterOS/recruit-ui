"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// src/recruit/company-logo.tsx
var _react = require('react');
var _avatar = require('@epicbagel/saas-kit/primitives/avatar');
var _jsxruntime = require('react/jsx-runtime');
function companyDomain(website) {
  if (!_optionalChain([website, 'optionalAccess', _ => _.trim, 'call', _2 => _2()])) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(website) ? website : `https://${website.trim()}`);
    const domain = url.hostname.toLowerCase().replace(/^www\./, "");
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port || !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(domain) || /\.(localhost|local|internal|test|invalid)$/i.test(domain)) return null;
    return domain;
  } catch (e) {
    return null;
  }
}
function companyLogoSources(website, logoUrl, lookupByDomain = false) {
  const domain = lookupByDomain ? companyDomain(website) : null;
  const recorded = _optionalChain([logoUrl, 'optionalAccess', _3 => _3.trim, 'call', _4 => _4()]);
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
  const [index, setIndex] = _react.useState.call(void 0, 0);
  const src = sources[index];
  const tryNext = () => setIndex((current) => current === index ? current + 1 : current);
  const padding = { xs: "p-1", sm: "p-1", md: "p-1.5", lg: "p-1.5", xl: "p-2" }[size];
  return /* @__PURE__ */ _jsxruntime.jsxs.call(void 0, _avatar.Avatar, { size, shape: square ? "square" : "circle", border: true, className: monochrome ? "bg-white grayscale" : void 0, children: [
    src && /* @__PURE__ */ _jsxruntime.jsx.call(void 0,
      _avatar.AvatarImage,
      {
        src,
        alt: _nullishCoalesce(alt, () => ( `${name} logo`)),
        fit: "contain",
        referrerPolicy: "no-referrer",
        className: padding,
        onLoad: (event) => {
          if (src !== _optionalChain([propsLogoUrl, 'optionalAccess', _5 => _5.trim, 'call', _6 => _6()]) && index < sources.length - 1 && event.currentTarget.naturalWidth < 32) tryNext();
        },
        onLoadingStatusChange: (status) => {
          if (status === "error") tryNext();
        }
      },
      src
    ),
    /* @__PURE__ */ _jsxruntime.jsx.call(void 0, _avatar.AvatarFallback, { shape: square ? "square" : "circle", textSize: "micro", children: _nullishCoalesce(_optionalChain([name, 'access', _7 => _7.trim, 'call', _8 => _8(), 'access', _9 => _9[0], 'optionalAccess', _10 => _10.toUpperCase, 'call', _11 => _11()]), () => ( "?")) })
  ] });
}
function CompanyLogo(props) {
  const sources = companyLogoSources(props.website, props.logoUrl, props.lookupByDomain);
  return /* @__PURE__ */ _jsxruntime.jsx.call(void 0, CompanyLogoImage, { ...props, sources }, JSON.stringify([props.name, sources]));
}





exports.companyDomain = companyDomain; exports.companyLogoSources = companyLogoSources; exports.CompanyLogo = CompanyLogo;
