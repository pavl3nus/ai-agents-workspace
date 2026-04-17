import type { AgentNode, AgentEdge } from './agents';

export const INITIAL_NODES: AgentNode[] = [
  {
    id: 'initiator',
    name: 'Initiator',
    role: 'Task analyzer',
    status: 'idle',
    progress: 0,
    avatar: '/avatars/1.jpg'
  },
  {
    id: 'universal',
    name: 'Operator',
    role: 'Universal agent',
    status: 'idle',
    progress: 0,
    avatar: '/avatars/2.jpg'
  },
  {
    id: 'synthesizer',
    name: 'Synthesizer',
    role: 'Result builder',
    status: 'idle',
    progress: 0,
    avatar: '/avatars/3.jpg'
  }
];

export const INITIAL_EDGES: AgentEdge[] = [
  { id: 'e1', source: 'initiator', target: 'universal', animated: false, status: 'inactive' },
  { id: 'e2', source: 'universal', target: 'synthesizer', animated: false, status: 'inactive' },
];