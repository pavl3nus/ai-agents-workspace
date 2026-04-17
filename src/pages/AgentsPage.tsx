import { useLocation } from "react-router-dom";
import { useState, useEffect, useCallback, useRef } from "react";
import { INITIAL_NODES, INITIAL_EDGES } from "../agents/agentsConfig";
import { AgentPipeline } from "../agents/agentPipeline";
import { AgentCard } from "../components/AgentCard";
import { AgentGraph } from "../components/AgentGraph";
import { TaskInfo } from "../components/TaskInfo";
import { PipelineResult } from "../components/PipelineResult";
import { useCardPositions } from "../hooks/useCardPositions";
import type { AgentNode, AgentEdge, TaskData } from "../agents/agents";
import "../styles/AgentsPage.css";

export default function AgentsPage() {
  const location = useLocation();
  const state = location.state as TaskData & { file?: File };
  const { containerRef, positions, setCardRef } = useCardPositions<HTMLDivElement>();
  const pipelineRef = useRef<AgentPipeline | null>(null);

  const [nodes, setNodes] = useState<AgentNode[]>(() =>
    INITIAL_NODES.map(n => ({ ...n, status: "idle" as const, progress: 0 }))
  );
  const [edges, setEdges] = useState<AgentEdge[]>(INITIAL_EDGES);
  const [finalResult, setFinalResult] = useState<PipelineResult>({});

  const { prompt = "", fileName, fileSize, file } = state || {};

  const updateNode = useCallback((id: string, updates: Partial<AgentNode>) => {
    setNodes(prev => prev.map(node => 
      node.id === id ? { ...node, ...updates } : node
    ));
  }, []);

  const onProgress = useCallback((id: string, progress: number) => {
    requestAnimationFrame(() => {
      setNodes(prev => prev.map(node => {
        if (node.id !== id) return node;
        const newProgress = Math.max(node.progress, Math.round(progress));
        if (node.progress === newProgress) return node;
        return { ...node, progress: newProgress };
      }));
    });
  }, []);

  const animateTransfer = useCallback(async (edgeId: string, duration = 1500) => {
    setEdges(prev => prev.map(edge =>
      edge.id === edgeId ? { ...edge, animated: true, status: "active" } : edge
    ));
    
    await new Promise(resolve => setTimeout(resolve, duration));
    
    setEdges(prev => prev.map(edge =>
      edge.id === edgeId ? { ...edge, animated: false, status: "inactive" } : edge
    ));
  }, []);

  useEffect(() => {
    const pipeline = new AgentPipeline({ updateNode, animateTransfer, onProgress });
    pipelineRef.current = pipeline;

    pipeline
      .execute({ prompt, file })
      .then(setFinalResult)
      .catch(error => console.error("Pipeline failed:", error));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="agents-page">
      <TaskInfo prompt={prompt} fileName={fileName} fileSize={fileSize} />

      <div className="agent-graph" ref={containerRef}>
        <AgentGraph edges={edges} positions={positions} />

        <ul className="agents-page__nodes-list">
          {nodes.map(node => (
            <li
              key={node.id}
              ref={el => setCardRef(node.id, el)}
              className="agents-page__node-item"
            >
              <AgentCard node={node} />
            </li>
          ))}
        </ul>
      </div>

      <PipelineResult text={finalResult.text} image={finalResult.image} />
    </section>
  );
}

// Добавить тип
interface PipelineResult {
  text?: string;
  image?: string;
}