export interface AgentNode {
  id: string;
  name: string;
  role: string;
  status: 'idle' | 'working' | 'done' | 'error';
  progress: number;
  avatar: string;
  result?: unknown;
}

export interface AgentEdge {
  id: string;
  source: string;
  target: string;
  animated: boolean;
  status: 'active' | 'inactive';
}

export interface TaskData {
  prompt: string;
  fileName: string | null;
  fileSize: number | null;
}