import type { AgentNode } from "./agents";

export class ImageProcessor {
  private readonly updateNode: (
    id: string,
    updates: Partial<AgentNode>,
  ) => void;
  private readonly onProgress: (id: string, progress: number) => void;
  private objectUrls: string[] = [];

  constructor(
    updateNode: (id: string, updates: Partial<AgentNode>) => void,
    onProgress: (id: string, progress: number) => void,
  ) {
    this.updateNode = updateNode;
    this.onProgress = onProgress;
  }

  private loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = e.target?.result as string;
      };

      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private applySepiaFilter(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
  ): void {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
      data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
      data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
    }

    ctx.putImageData(imageData, 0, 0);
  }

  async processWithProgress(
    imageFile: File,
    progressCallback: (progress: number) => void,
  ): Promise<string> {
    const workDuration = 1000 + Math.random() * 2000 + 2000;

    const img = await this.loadImage(imageFile);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Failed to get canvas context");
    }

    const maxWidth = 800;
    const scale = maxWidth / img.width;
    canvas.width = maxWidth;
    canvas.height = img.height * scale;

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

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

    this.applySepiaFilter(ctx, canvas.width, canvas.height);

    progressCallback(100);

    const result = canvas.toDataURL("image/jpeg");

    canvas.remove();

    return result;
  }

  async process(imageFile: File): Promise<string> {
    this.updateNode("universal", { status: "working", progress: 0 });

    try {
      const result = await this.processWithProgress(imageFile, (progress) => {
        this.onProgress("universal", progress);
      });

      this.updateNode("universal", { status: "done", progress: 100 });

      return result;
    } catch (error) {
      this.updateNode("universal", { status: "error" });
      throw error;
    }
  }

  cleanup(): void {
    this.objectUrls.forEach((url) => URL.revokeObjectURL(url));
    this.objectUrls = [];
  }
}
