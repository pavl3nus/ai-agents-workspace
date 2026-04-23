export type AgentId =
  | "initiator"
  | "searcher"
  | "filter"
  | "enricher"
  | "validator"
  | "synthesizer";

export type RouteTarget = AgentId | "parallel_two" | "parallel_three";

export interface Transition {
  nextAgents: RouteTarget[];
  probabilities: number[];
}

export interface AgentNode {
  id: AgentId;
  name: string;
  role: string;
  status: "idle" | "working" | "done" | "error" | "waiting";
  progress: number;
  avatar: string;
}

export interface AgentEdge {
  id: string;
  source: AgentId;
  target: AgentId;
  animated: boolean;
  status: "active" | "inactive";
}

export interface TaskData {
  prompt: string;
  fileName: string | null;
  fileSize: number | null;
  file: File
}

export interface PipelineContext {
  prompt: string;
  file?: File;
  hasFile: boolean;
  path: string[];
  contributions: { agent: AgentId; text: string }[];
  wasParallel: boolean;
}

export interface PipelineResult {
  text?: string;
  image?: string;
  path?: string;
  contributions?: string[];
  summary?: string;
}