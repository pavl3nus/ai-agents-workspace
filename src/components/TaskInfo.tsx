import "../styles/TaskInfo.css";

interface TaskInfoProps {
  prompt: string;
  fileName?: string | null;
  fileSize?: number | null;
}

export function TaskInfo({ prompt, fileName, fileSize }: TaskInfoProps) {

  const isLongPrompt = prompt.length > 40 || prompt.split(' ').some(word => word.length > 15);

  return (
    <div className="task-info">
      <h3>Current Task</h3>
      <div className="task-info__content">
        <p className={`task-info__prompt ${isLongPrompt ? 'task-info__prompt--long' : ''}`}>
          Prompt: {prompt || "(no text)"}
        </p>
        {fileName && (
          <p className="task-info__file">
            File: {fileName} ({((fileSize || 0) / 1024).toFixed(2)} KB)
          </p>
        )}
      </div>
    </div>
  );
}