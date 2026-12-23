import { z } from "zod";

export const AccessScopeSchema = z.enum(["workspace", "free-read", "full-local"]);
export type AccessScope = z.infer<typeof AccessScopeSchema>;

export const ToolNameSchema = z.enum([
  "list_dir",
  "read_file",
  "write_file",
  "edit_file",
  "move_path",
  "delete_path",
  "find_files",
  "grep_search",
  "run_command",
  "list_tasks",
  "task_status",
  "send_input",
  "kill_task",
  "git_status",
  "git_diff",
  "git_log",
  "manage_checklist",
  "manage_tasks",
  "save_artifact",
  "read_artifact",
  "list_skills",
  "read_skill",
  "read_global_rules",
]);
export type ToolName = z.infer<typeof ToolNameSchema>;

export const READ_ONLY_TOOLS: ReadonlySet<string> = new Set<ToolName>([
  "list_dir",
  "read_file",
  "find_files",
  "grep_search",
  "list_tasks",
  "task_status",
  "git_status",
  "git_diff",
  "git_log",
  "list_skills",
  "read_skill",
  "read_global_rules",
]);


export const BridgeConfigPublicSchema = z.object({
  port: z.number().int().min(1024).max(65535),
  allowedExtensionIds: z.array(z.string()),
  activeWorkspace: z.string(),
  recentWorkspaces: z.array(z.string()),
  allowedRoots: z.array(z.string()),
  accessScope: AccessScopeSchema,
  skillRoots: z.array(z.string()),
  globalAgentsPath: z.string(),
  mcpStdioPath: z.string().optional(),
});
export type BridgeConfigPublic = z.infer<typeof BridgeConfigPublicSchema>;

export interface PolicyBlockInfo {
  requestedPath: string;
  canonicalPath?: string;
  parentDir?: string;
  code: "HARD_BLOCKED" | "OUTSIDE_WORKSPACE" | "SENSITIVE_PATH" | "NO_WORKSPACE" | "INVALID_PATH";
  message: string;
  op: "read" | "write";
}

export interface ToolCallResponse {
  ok: boolean;
  tool: string;
  data?: unknown;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface CheckpointSummary {
  id: string;
  turnId: string;
  workspace: string;
  filePath: string;
  op: string;
  existed: boolean;
  bytes: number;
  createdAt: string;
  revertedAt: string | null;
}

export type TaskStatus = "todo" | "in_progress" | "done";

export interface TaskItem {
  id: string;
  workspace: string;
  title: string;
  details: string;
  status: TaskStatus;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItem {
  title: string;
  status: "pending" | "in_progress" | "done" | "skipped" | "failed";
}

export interface AuditEntry {
  ts: string;
  source: "extension" | "mcp-http" | "mcp-stdio";
  tool: string;
  ok: boolean;
  durationMs: number;
  args: Record<string, unknown>;
  errorCode?: string;
}

export interface SkillSummary {
  name: string;
  description: string;
  path: string;
  source: string;
}

