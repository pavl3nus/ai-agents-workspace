import type { AgentEdge } from "../agents/agents";
import "../styles/AgentGraph.css";

interface AgentGraphProps {
  edges: AgentEdge[];
  positions: Map<string, { x: number; y: number }>;
}

export function AgentGraph({ edges, positions }: AgentGraphProps) {
  return (
    <svg className="agent-graph__edges-layer">
      {edges.map((edge) => {
        const sourcePos = positions.get(edge.source);
        const targetPos = positions.get(edge.target);
        if (!sourcePos || !targetPos) return null;

        return (
          <line
            key={edge.id}
            x1={sourcePos.x}
            y1={sourcePos.y}
            x2={targetPos.x}
            y2={targetPos.y}
            stroke={edge.status === "active" ? "#ff00ff" : "transparent"}
            strokeWidth={7}
            className={
              edge.animated
                ? "agent-graph__edge--animated"
                : edge.status === "active"
                  ? "agent-graph__edge--active"
                  : ""
            }
          />
        );
      })}
    </svg>
  );
}
