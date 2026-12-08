// src/recruit/candidate-cover-header.tsx
import { cn } from "@epicbagel/saas-kit/lib/utils";
import { AspectRatio } from "@epicbagel/saas-kit/primitives/aspect-ratio";
import { CoverBanner } from "@epicbagel/saas-kit/primitives/cover-banner";
import { PanelSection } from "@epicbagel/saas-kit/primitives/panel-section";
import { jsx, jsxs } from "react/jsx-runtime";
function CandidateCoverImage({
  children,
  size = "default",
  softenUntilHover = false,
  className,
  ...props
}) {
  if (children == null) return null;
  const frameProps = {
    "data-slot": "candidate-cover-image",
    className: cn(
      "w-full overflow-hidden bg-muted [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_img]:object-center",
      size === "compact" && "relative aspect-[4/1] max-h-[96px]",
      size === "strip" && "relative aspect-[6/1]",
      softenUntilHover && "[&_img]:opacity-75 [&_img]:grayscale-[0.2] group-hover:[&_img]:opacity-100 group-hover:[&_img]:grayscale-0",
      className
    ),
    ...props
  };
  return size === "compact" || size === "strip" ? /* @__PURE__ */ jsx("div", { ...frameProps, children }) : /* @__PURE__ */ jsx(AspectRatio, { ratio: 4, ...frameProps, children });
}
function candidateCoverSeed(seed, name) {
  if (seed !== void 0) return seed;
  return typeof name === "string" || typeof name === "number" ? name : null;
}
var ROW_PADDING = "px-3 py-2";
var DIALOG_PADDING = "p-4";
function CandidateCoverHeader({
  cover,
  coverFallback = "none",
  coverSeed,
  coverSize = "default",
  children,
  padding = "card-header",
  softenCoverUntilHover = false,
  className,
  ...props
}) {
  const stock = cover === void 0 && coverFallback === "stock";
  const media = stock ? /* @__PURE__ */ jsx(CoverBanner, { seed: coverSeed }) : cover;
  const clip = media != null || padding !== "none";
  const frame = /* @__PURE__ */ jsx(CandidateCoverImage, { size: coverSize, softenUntilHover: softenCoverUntilHover, children: media });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-slot": "candidate-cover-header",
      className: cn(clip && "overflow-hidden", className),
      ...props,
      children: [
        stock ? /* @__PURE__ */ jsx("div", { "data-slot": "candidate-cover-stock", className: "print:hidden", children: frame }) : frame,
        /* @__PURE__ */ jsx(
          PanelSection,
          {
            as: "div",
            padding: padding === "none" || padding === "dialog" || padding === "row" ? "none" : padding === "compact" ? "compact" : "default",
            className: cn(padding === "card-header" && "pb-3 pt-5", padding === "dialog" && DIALOG_PADDING, padding === "row" && ROW_PADDING),
            children
          }
        )
      ]
    }
  );
}

export {
  CandidateCoverImage,
  candidateCoverSeed,
  CandidateCoverHeader
};
