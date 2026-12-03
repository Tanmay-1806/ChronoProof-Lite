import {
  FrontendRenderer,
  FrontendRendererArgs,
} from "@streamlit/component-v2-lib";
import { StrictMode } from "react";
import { createRoot, Root } from "react-dom/client";

import MyComponent, {
  ChronoProofDataShape,
  ChronoProofStateShape,
} from "./MyComponent";
import "./styles.css";

const reactRoots: WeakMap<FrontendRendererArgs["parentElement"], Root> =
  new WeakMap();

const ChronoProofRoot: FrontendRenderer<
  ChronoProofStateShape,
  ChronoProofDataShape
> = (args) => {
  const { data, parentElement, setStateValue, setTriggerValue } = args;

  const rootElement = parentElement.querySelector(".react-root");
  if (!rootElement) {
    throw new Error("Unexpected: React root element not found");
  }

  let reactRoot = reactRoots.get(parentElement);
  if (!reactRoot) {
    reactRoot = createRoot(rootElement);
    reactRoots.set(parentElement, reactRoot);
  }

  const { mode, payload } = data;

  const hostElement = (parentElement as unknown as ShadowRoot).host ?? parentElement;

  reactRoot.render(
    <StrictMode>
      <MyComponent
        mode={mode}
        payload={payload}
        setStateValue={setStateValue}
        setTriggerValue={setTriggerValue}
        hostElement={hostElement}
      />
    </StrictMode>,
  );

  return () => {
    const existing = reactRoots.get(parentElement);
    if (existing) {
      existing.unmount();
      reactRoots.delete(parentElement);
    }
  };
};

export default ChronoProofRoot;
