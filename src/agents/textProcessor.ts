import type { AgentNode } from "./agents";

export class TextProcessor {
  private readonly updateNode: (id: string, updates: Partial<AgentNode>) => void;
  private readonly onProgress: (id: string, progress: number) => void;

  constructor(
    updateNode: (id: string, updates: Partial<AgentNode>) => void,
    onProgress: (id: string, progress: number) => void
  ) {
    this.updateNode = updateNode;
    this.onProgress = onProgress;
  }

  async processWithProgress(text: string, progressCallback: (progress: number) => void): Promise<string> {
    const workDuration = 1000 + Math.random() * 2000 + 2000;
    
    const steps = 20;
    const stepDuration = workDuration / steps;
    
    let lastProgress = 0;
    progressCallback(0);
    
    for (let i = 1; i <= steps; i++) {
      await new Promise((resolve) => setTimeout(resolve, stepDuration));
      const progress = Math.round((i / steps) * 100);
      
      if (progress !== lastProgress) {
        lastProgress = progress;
        progressCallback(progress);
      }
    }
    
    const inverted = text.split("").reverse().join("");
    
    progressCallback(100);
    
    return inverted;
  }

  async process(text: string): Promise<string> {
    this.updateNode("universal", { status: "working", progress: 0 });
    
    const result = await this.processWithProgress(text, (progress) => {
      this.onProgress("universal", progress);
    });
    
    this.updateNode("universal", { status: "done", progress: 100 });
    
    return result;
  }
}