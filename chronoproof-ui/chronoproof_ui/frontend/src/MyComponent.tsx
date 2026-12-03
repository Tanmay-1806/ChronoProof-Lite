import { FrontendRendererArgs } from "@streamlit/component-v2-lib";
import { FC, ReactElement, useCallback } from "react";

import AmbientBackdrop, { AmbientBackdropData } from "./components/AmbientBackdrop";
import ArchitectureFlow, { ArchitectureFlowData } from "./components/ArchitectureFlow";
import CryptoExplorer, { CryptoExplorerData } from "./components/CryptoExplorer";
import FingerprintView, { FingerprintViewData } from "./components/FingerprintView";
import PipelineStage, { PipelineStageData } from "./components/PipelineStage";

export type ChronoProofStateShape = {
  selected_seq: number | null;
  action: string | null;
};

export type ChronoProofDataShape = {
  mode:
    | "pipeline_stage"
    | "crypto_explorer"
    | "fingerprint_view"
    | "ambient_backdrop"
    | "architecture_flow";
  payload:
    | PipelineStageData
    | CryptoExplorerData
    | FingerprintViewData
    | AmbientBackdropData
    | ArchitectureFlowData;
};

export type ChronoProofProps = Pick<
  FrontendRendererArgs<ChronoProofStateShape, ChronoProofDataShape>,
  "setStateValue" | "setTriggerValue"
> &
  ChronoProofDataShape & {
    hostElement?: Element | null;
  };

const MyComponent: FC<ChronoProofProps> = ({
  mode,
  payload,
  setStateValue,
  setTriggerValue,
  hostElement,
}): ReactElement => {
  const handleAction = useCallback(
    (action: string) => {
      setTriggerValue("action", `${action}:${Date.now()}`);
    },
    [setTriggerValue],
  );

  const handleSelectSeq = useCallback(
    (seq: number) => {
      setStateValue("selected_seq", seq);
    },
    [setStateValue],
  );

  if (mode === "ambient_backdrop") {
    return (
      <AmbientBackdrop
        payload={payload as AmbientBackdropData}
        hostElement={hostElement}
      />
    );
  }
  if (mode === "architecture_flow") {
    return <ArchitectureFlow payload={payload as ArchitectureFlowData} />;
  }
  if (mode === "pipeline_stage") {
    return (
      <PipelineStage
        payload={payload as PipelineStageData}
        onTriggerAction={handleAction}
      />
    );
  }
  if (mode === "crypto_explorer") {
    return (
      <CryptoExplorer
        payload={payload as CryptoExplorerData}
        onSelectSeq={handleSelectSeq}
      />
    );
  }
  return <FingerprintView payload={payload as FingerprintViewData} />;
};

export default MyComponent;
