import type {
  PolicyBlockInfo,
} from "@gemini-local-bridge/shared";
import type { ExecutionMode } from "./execution-mode.js";

export type { ExecutionMode };

export interface ExtensionSettings {
  port: number;
  token: string;
  paired: boolean;
  executionMode: ExecutionMode;
  megaTurboAccepted: boolean;
  maxAutoTurns: number;
  injectMode: "attach" | "inline";
  includeGlobalRules: boolean;
  includeWorkspaceRules: boolean;
}

export const DEFAULT_EXTENSION_SETTINGS: ExtensionSettings = {
  port: 47821,
  token: "",
  paired: false,
  executionMode: "request-review",
  megaTurboAccepted: false,
  maxAutoTurns: 8,
  injectMode: "attach",
  includeGlobalRules: false,
  includeWorkspaceRules: false,
};

export interface QueuedMcpCall {
  callKey: string;
  id: string;
  tool: string;
  args: Record<string, unknown>;
  status: "pending" | "running" | "done" | "error" | "rejected";
  highRisk: boolean;
  riskReasons: string[];
  diffPreview?: {
    patch: string;
    added: number;
    removed: number;
  };
  policyBlock?: PolicyBlockInfo;
  resultText?: string;
  errorMessage?: string;
  updatedAt: number;
}

export interface TabBridgeState {
  tabId: number;
  calls: QueuedMcpCall[];
  autoTurnsUsed: number;
  isAutoRunning?: boolean;
}

export interface SerializableAttachment {
  filename: string;
  mime: string;
  encoding: "utf8" | "base64";
  content: string;
}

export interface DomDiagnosticsReport {
  url: string;
  timestamp: string;
  composer: { found: boolean; selector: string | null };
  sendButton: { found: boolean; disabled: boolean | null; selector: string | null };
  fileInput: { found: boolean; selector: string | null };
  streaming: { active: boolean; selector: string | null };
  responseContainersCount: number;
  codeBlocksCount: number;
  detectedMcpCallsCount: number;
}
