export const delay = (ms: number): Promise<void> => 
  new Promise((resolve) => setTimeout(resolve, ms));

export const randomDuration = (): number => 
  1000 + Math.random() * 2000;

export const simulateProgress = async (
  onProgress: (progress: number) => void,
  duration: number = randomDuration()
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