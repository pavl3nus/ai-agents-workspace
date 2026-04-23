import type { AgentId, Transition } from "./agents";
import type { PipelineContext } from "./agents";

const TRANSITION_MAP: Partial<Record<AgentId, Transition>> = {
  initiator: {
    nextAgents: [
      "searcher",
      "filter",
      "enricher",
      "parallel_two",
      "parallel_three",
    ],
    probabilities: [0.2, 0.2, 0.2, 0.2, 0.2],
  },
  searcher: {
    nextAgents: ["validator", "synthesizer"],
    probabilities: [0.8, 0.2],
  },
  filter: {
    nextAgents: ["validator", "synthesizer"],
    probabilities: [0.8, 0.2],
  },
  enricher: {
    nextAgents: ["validator", "synthesizer"],
    probabilities: [0.8, 0.2],
  },
  validator: {
    nextAgents: ["enricher", "searcher", "filter", "synthesizer"],
    probabilities: [0.25, 0.25, 0.25, 0.25],
  },
};

const modifyProbabilities = (
  baseProbabilities: number[],
  transition: Transition,
  context: PipelineContext,
): number[] => {
  const modified = [...baseProbabilities];

  if (context.prompt.length > 100) {
    modified[0] += 0.2;
    if (modified.length > 4) modified[4] += 0.1;
  }
  if (context.prompt.length < 20) {
    modified[modified.length - 1] += 0.2;
  }

  if (context.prompt.includes("?")) {
    const idx = transition.nextAgents.indexOf("validator");
    if (idx >= 0) modified[idx] = Math.min(modified[idx] + 0.15, 0.35);
  }

  if (context.hasFile) {
    const enricherIdx = transition.nextAgents.indexOf(
      "enricher");
    if (enricherIdx >= 0) modified[enricherIdx] += 0.15;
    if (modified.length > 3) modified[3] += 0.1;
  }

  if (/\d/.test(context.prompt)) {
    const idx = transition.nextAgents.indexOf("validator");
    if (idx >= 0) modified[idx] = Math.min(modified[idx] + 0.1, 0.35);
  }

  const sum = modified.reduce((a, b) => a + b, 0);
  return modified.map((p) => p / sum);
};

export const decide = (
  currentAgentId: AgentId,
  context: PipelineContext,
): AgentId[] => {
  const transition = TRANSITION_MAP[currentAgentId];
  if (!transition) return ["synthesizer"];

  if (currentAgentId === "validator") {
    const validatorCount = context.path.filter(
      (id) => id === "validator",
    ).length;
    if (validatorCount >= 2) return ["synthesizer"];
  }

  const probabilities = modifyProbabilities(
    transition.probabilities,
    transition,
    context,
  );

  const random = Math.random();
  let cumulative = 0;

  for (let i = 0; i < transition.nextAgents.length; i++) {
    cumulative += probabilities[i];
    if (random <= cumulative) {
      const nextAgent = transition.nextAgents[i];

      if (nextAgent === "parallel_two") return ["searcher", "filter"];
      if (nextAgent === "parallel_three")
        return ["searcher", "filter", "enricher"];

      return [nextAgent as AgentId];
    }
  }

  return [transition.nextAgents[transition.nextAgents.length - 1] as AgentId];
};
