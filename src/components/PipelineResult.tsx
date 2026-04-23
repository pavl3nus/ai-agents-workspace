import { useNavigate } from "react-router-dom";
import "../styles/PipelineResult.css";
import "../styles/button.css";

interface PipelineResultProps {
  text?: string;
  image?: string;
  path?: string;
  contributions?: string[];
  summary?: string;
}

export function PipelineResult({
  text,
  path,
  contributions,
  summary,
}: PipelineResultProps) {
  const navigate = useNavigate();

  const hasContent = text || path || contributions?.length;
  if (!hasContent) return null;

  return (
    <div className="pipeline-result">
      {summary && (
        <div className="pipeline-result__text">
          <h3 className="pipeline-result__title">Result</h3>
          <p className="pipeline-result__content">{summary}</p>
          <p className="pipeline-result__content">{text}</p>
        </div>
      )}

      {path && (
        <div className="pipeline-result__path">
          <h3 className="pipeline-result__title">Path</h3>
          <p className="pipeline-result__content">{path}</p>
        </div>
      )}

      {contributions && (
        <div className="pipeline-result__contributions">
          <h3 className="pipeline-result__title">Agents work</h3>
          <ul className="pipeline-result__contributors-list">
            {contributions.map((el, index) => (
              <li key={index} className="pipeline-result__contributors-item">
                {el}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button className="btn" onClick={() => navigate("/")}>
        <span className="btn__text">Home</span>
      </button>
    </div>
  );
}
