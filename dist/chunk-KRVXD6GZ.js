// src/recruit/candidate-header-actions.tsx
import { Button } from "@epicbagel/saas-kit/primitives/button";
import { Icon } from "@epicbagel/saas-kit/primitives/icon";
import { Stack } from "@epicbagel/saas-kit/primitives/stack";
import { createContext, useContext } from "react";
import { jsx } from "react/jsx-runtime";
var HeaderActionsAppearance = createContext("quiet");
function useCandidateHeaderActionsAppearance(own) {
  const inherited = useContext(HeaderActionsAppearance);
  return own ?? inherited;
}
function CandidateHeaderActions({ children, appearance = "quiet", ...props }) {
  const outlined = appearance === "outlined";
  return /* @__PURE__ */ jsx(HeaderActionsAppearance.Provider, { value: appearance, children: /* @__PURE__ */ jsx(
    Stack,
    {
      "data-slot": "candidate-header-actions",
      "data-appearance": appearance,
      direction: "horizontal",
      gap: outlined ? "sm" : "lg",
      align: "center",
      justify: "end",
      wrap: true,
      shrink: false,
      marginEnd: outlined ? "none" : "negative-xs",
      ...props,
      children
    }
  ) });
}
function CandidateIconAction({ icon, title, onClick, appearance, ...props }) {
  const outlined = useCandidateHeaderActionsAppearance(appearance) === "outlined";
  return /* @__PURE__ */ jsx(
    Button,
    {
      size: "icon-sm",
      variant: outlined ? "outline-subtle" : "quiet",
      title,
      ...props,
      onClick: (event) => {
        event.stopPropagation();
        onClick?.(event);
      },
      children: /* @__PURE__ */ jsx(Icon, { icon, size: "md" })
    }
  );
}

export {
  useCandidateHeaderActionsAppearance,
  CandidateHeaderActions,
  CandidateIconAction
};
