import type { AgentNode } from "./agents";
import { TextProcessor } from "./textProcessor";
import { ImageProcessor } from "./imageProcessor";
import { delay, simulateProgress } from "./pipelineUtils";

export interface PipelineContext {
  prompt?: string;
  file?: File;
}

export interface PipelineResult {
  text?: string;
  image?: string;
}

export interface PipelineDependencies {
  updateNode: (id: string, updates: Partial<AgentNode>) => void;
  animateTransfer: (edgeId: string, duration?: number) => Promise<void>;
  onProgress: (id: string, progress: number) => void;
}

export class AgentPipeline {
  private textProcessor: TextProcessor;
  private imageProcessor: ImageProcessor;
  private deps: PipelineDependencies;

  constructor(deps: PipelineDependencies) {
    this.deps = deps;
    this.textProcessor = new TextProcessor(deps.updateNode, deps.onProgress);
    this.imageProcessor = new ImageProcessor(deps.updateNode, deps.onProgress);
  }

  async execute({ prompt, file }: PipelineContext): Promise<PipelineResult> {
    const hasText = !!prompt?.trim();
    const hasImage = !!file;

    if (!hasText && !hasImage) return {};

    await this.runPhase("initiator", 3000);
    await this.deps.animateTransfer("e1", 2000);

    const result = await this.runUniversalPhase(
      hasText,
      hasImage,
      prompt,
      file,
    );

    await this.deps.animateTransfer("e2", 2000);
    await this.runPhase("synthesizer");

    return result;
  }

  private async runPhase(nodeId: string, initialDelay = 0): Promise<void> {
    if (initialDelay) await delay(initialDelay);

    this.deps.updateNode(nodeId, { status: "working", progress: 0 });
    await simulateProgress((p) => this.deps.onProgress(nodeId, p));
    await delay(200);
    this.deps.updateNode(nodeId, { status: "done" });
  }

  private async runUniversalPhase(
    hasText: boolean,
    hasImage: boolean,
    prompt?: string,
    file?: File,
  ): Promise<PipelineResult> {
    this.deps.updateNode("universal", { status: "working", progress: 0 });

    let textProgress = 0;
    let imageProgress = 0;
    let lastProgress = 0;

    const updateProgress = () => {
      let total = 0;
      let count = 0;
      if (hasText) {
        total += textProgress;
        count++;
      }
      if (hasImage) {
        total += imageProgress;
        count++;
      }

      const avg = Math.round(count ? total / count : 0);
      if (avg !== lastProgress) {
        lastProgress = avg;
        this.deps.onProgress("universal", avg);
      }
    };

    const promises: Promise<string>[] = [];

    if (hasText) {
      promises.push(
        this.textProcessor.processWithProgress(prompt!, (p) => {
          textProgress = p;
          updateProgress();
        }),
      );
    }

    if (hasImage && file) {
      promises.push(
        this.imageProcessor.processWithProgress(file, (p) => {
          imageProgress = p;
          updateProgress();
        }),
      );
    }

    const results = await Promise.allSettled(promises);

    const getResult = (index: number): string | undefined => {
      const r = results[index];
      return r?.status === "fulfilled" ? r.value : undefined;
    };

    const textResult = hasText ? getResult(0) : undefined;
    const imageResult = hasImage
      ? getResult(hasText ? 1 : 0)
      : undefined;

    await delay(200);
    this.deps.updateNode("universal", { status: "done" });

    return { text: textResult, image: imageResult };
  }
}
