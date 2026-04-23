import type { PipelineContext, PipelineResult } from "./agents";
import { EDGE_MESSAGES, INITIAL_NODES } from "./agentsConfig";

export const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const randomDuration = (): number => 1000 + Math.random() * 2000;

export const simulateProgress = async (
  onProgress: (progress: number) => void,
  duration: number = randomDuration(),
): Promise<void> => {
  const steps = 20;
  const stepDuration = duration / steps;

  onProgress(0);

  let lastProgress = 0;

  for (let i = 1; i <= steps; i++) {
    await delay(stepDuration);
    const progress = Math.round((i / steps) * 100);

    if (progress !== lastProgress) {
      lastProgress = progress;
      onProgress(progress);
    }
  }

  onProgress(100);
};

export const getContribution = (from: string, to?: string): string => {
  if (to) {
    const edgeId = `e-${from}-${to}`;
    if (EDGE_MESSAGES[edgeId]) {
      return EDGE_MESSAGES[edgeId];
    }
  }
  return "Task completed";
};

export const getName = (id: string): string => {
  const node = INITIAL_NODES.find((n) => n.id === id);
  return node?.name || id;
};

export const buildResult = (context: PipelineContext): PipelineResult => {
  const pathStr = context.path.join(" → ");
  const contributionsStr = context.contributions.map(
    (c) => `${getName(c.agent)}: ${c.text}`,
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
};
