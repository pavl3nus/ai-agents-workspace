import { motion } from "framer-motion";
import type { AgentNode } from "../agents/agents";
import type { CSSProperties } from "react";
import { useState } from "react";
import "../styles/AgentCard.css";

interface AgentCardProps {
  node: AgentNode;
  style?: CSSProperties;
}

export function AgentCard({ node, style }: AgentCardProps) {
  const [avatarError, setAvatarError] = useState(false);

  const getStatusColor = (status: AgentNode["status"]) => {
    switch (status) {
      case "working":
        return "var(--status-working)";
      case "done":
        return "var(--status-done)";
      case "error":
        return "var(--status-error)";
      default:
        return "var(--status-idle)";
    }
  };

  const pulseAnimation = {
    scale: [1, 1.2, 1],
    opacity: [1, 0.7, 1],
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: "easeInOut" as const,
    },
  };

  return (
    <aside className="agent-card" style={style}>
      <div className="agent-card__header">
        <h3 className="agent-card__title">{node.name}</h3>
        <span className="agent-card__role">{node.role}</span>
      </div>
      
      {avatarError ? (
        <div className="agent-card__avatar-fallback">
          {node.name.charAt(0)}
        </div>
      ) : (
        <img 
          className="agent-card__avatar" 
          src={node.avatar} 
          alt={node.name}
          onError={() => setAvatarError(true)}
        />
      )}
      
      <div className="agent-card__status">
        <motion.span
          className={`agent-card__status-indicator ${node.status === "working" ? "agent-card__status-indicator--shimmer" : ""}`}
          animate={node.status === "done" ? pulseAnimation : ""}
          style={{
            color: node.status !== "working" ? getStatusColor(node.status) : undefined,
            display: "inline-block",
            fontSize: "1.2rem",
          }}
        >
          {node.status}
        </motion.span>
      </div>

      {node.status === "working" && (
        <div className="agent-card__progress">
          <div className="agent-card__progress-bar">
            <div 
              className="agent-card__progress-fill"
              style={{ width: `${node.progress}%` }}
            />
          </div>
          <span>{Math.round(node.progress)}%</span>
        </div>
      )}
    </aside>
  );
}