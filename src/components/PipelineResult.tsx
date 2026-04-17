import { useNavigate } from "react-router-dom";
import "../styles/PipelineResult.css";
import "../styles/button.css";

interface PipelineResultProps {
  text?: string;
  image?: string;
}

export function PipelineResult({ text, image }: PipelineResultProps) {
  const navigate = useNavigate();

  if (!text && !image) return null;

  return (
    <div className="pipeline-result">
      {text && (
        <div className="pipeline-result__text">
          <h3 className="pipeline-result__title">Processed Text:</h3>
          <p>{text}</p>
        </div>
      )}
      {image && (
        <div className="pipeline-result__image">
          <h3 className="pipeline-result__title">Processed Image:</h3>
          <img src={image} alt="Processed" style={{ maxWidth: "20vw" }} />
        </div>
      )}
      <button
        className="btn"
        onClick={() => navigate("/")}
      >
        <span className="btn__text">Home</span>
      </button>
    </div>
  );
}