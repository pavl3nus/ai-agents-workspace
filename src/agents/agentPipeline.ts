import type {
  AgentId,
  AgentNode,
  PipelineContext,
  PipelineResult,
  TaskData,
} from "./agents";
import { delay, simulateProgress } from "./pipelineUtils";

export interface PipelineDependencies {
  updateNode: (id: AgentId, updates: Partial<AgentNode>) => void;
  animateTransfer: (edgeId: string, duration?: number) => Promise<void>;
  onProgress: (id: AgentId, progress: number) => void;
  decide: (currentAgentId: AgentId, context: PipelineContext) => AgentId[];
  getContribution: (from: AgentId, to?: AgentId) => string;
  getName: (id: AgentId) => string;
}

export class AgentPipeline {
  deps: PipelineDependencies;

  constructor(deps: PipelineDependencies) {
    this.deps = deps;
  }

  async execute({ prompt, file }: Partial<TaskData>): Promise<PipelineResult> {
    const hasText = !!prompt?.trim();
    const hasImage = !!file;
    if (!hasText && !hasImage) return {};

    const context: PipelineContext = {
      prompt: prompt || "",
      file,
      hasFile: hasImage,
      path: [],
      contributions: [],
      wasParallel: false,
    };

    let currentAgent: AgentId = "initiator";
    await this.runAgent(currentAgent);
    context.path.push(this.deps.getName(currentAgent));

    while (currentAgent !== "synthesizer") {
      const nextAgents = this.deps.decide(currentAgent, context);

      if (nextAgents.length === 1) {
        const next = nextAgents[0];
        this.addContribution(currentAgent, context, next);

        await this.animateEdge(currentAgent, next);
        currentAgent = next;

        if (currentAgent !== "synthesizer") {
          await this.runAgent(currentAgent);
          context.path.push(this.deps.getName(currentAgent));
        }
      } else {
        context.wasParallel = true;

        this.addContribution(currentAgent, context, "validator");

        await this.animateEdgesFrom(currentAgent, nextAgents);
        await this.runAgentsParallel(nextAgents, context);

        for (const id of nextAgents) {
          this.addContribution(id, context, "validator");
        }

        await this.animateEdgesTo(nextAgents, "validator");
        currentAgent = "validator";
        await this.runAgent(currentAgent);
        context.path.push(this.deps.getName(currentAgent));
      }
    }

    await this.runAgent("synthesizer");
    context.path.push(this.deps.getName(currentAgent));
    this.addContribution("synthesizer", context);

    return this.buildResult(context);
  }

  private async runAgent(id: AgentId): Promise<void> {
    this.deps.updateNode(id, { status: "working", progress: 0 });
    await simulateProgress(
      (p) => this.deps.onProgress(id, p),
      Math.random() * 2000 + 3000,
    );
    await delay(800);
    this.deps.updateNode(id, { status: "done" });
  }

  private addContribution(
    id: AgentId,
    context: PipelineContext,
    nextAgent?: AgentId,
  ): void {
    const contribution = this.deps.getContribution(id, nextAgent);
    context.contributions.push({ agent: id, text: contribution });
  }

  private async runAgentsParallel(
    agentIds: AgentId[],
    context: PipelineContext,
  ): Promise<void> {
    await delay(200);
    await Promise.all(agentIds.map((id) => this.runAgent(id)));
    const group = agentIds.map((id) => this.deps.getName(id)).join(", ");
    context.path.push(`[${group}]`);
  }

  private async animateEdge(from: AgentId, to: AgentId): Promise<void> {
    this.deps.updateNode(to, { status: "waiting" });
    const edgeId = `e-${from}-${to}`;
    await this.deps.animateTransfer(edgeId, 1500);
  }

  private async animateEdgesFrom(
    from: AgentId,
    toIds: AgentId[],
  ): Promise<void> {
    await Promise.all(toIds.map((to) => this.animateEdge(from, to)));
  }

  private async animateEdgesTo(fromIds: AgentId[], to: AgentId): Promise<void> {
    await Promise.all(fromIds.map((id) => this.animateEdge(id, to)));
  }

  private buildResult(context: PipelineContext): PipelineResult {
    const pathStr = context.path.join(" → ");
    const contributionsStr = context.contributions.map(
      (c) => `${this.deps.getName(c.agent)}: ${c.text}`,
    );

    const summary = context.wasParallel
      ? "Complex work with parallels."
      : context.path.length > 4
        ? "Deep searching with validation."
        : "Fast work.";

    return {
      summary: summary,
      text: context.prompt,
      path: pathStr,
      contributions: contributionsStr,
    };
  }
}
