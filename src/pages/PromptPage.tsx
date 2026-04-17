import PromptSubmitButton from "../components/PromptSubmitButton";
import "../styles/PromptPage.css";
import FileInput from "../components/FileInput";
import floppyIcon from "../assets/floppy.svg";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function PromptPage() {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [promptText, setPromptText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
  };

  const isLocked = (!promptText.trim() && !selectedFile) || isLoading;

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLocked) return;
    setIsLoading(true);

    setTimeout(() => {
      navigate("/agents", {
        state: {
          prompt: promptText,
          fileName: selectedFile?.name || null,
          fileSize: selectedFile?.size || null,
          file: selectedFile,
        },
      });
    }, 1000);
  };

  return (
    <section className="prompt-page">
      <h1 className="prompt-page__logo">AI Agents Workspace</h1>
      <form className="prompt-page__form" onSubmit={handleFormSubmit}>
        <div className="prompt-page__textarea-wrapper">
          <textarea
            id="prompt"
            placeholder="Enter your prompt here..."
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
          ></textarea>
          {selectedFile && (
            <div className="prompt-page__file-indicator">
              <svg className="prompt-page__save-icon">
                <use href={`${floppyIcon}#floppy`} />
              </svg>
              <span className="prompt-page__file-name">
                {selectedFile.name}
              </span>
              <button
                className="prompt-page__file-remove"
                onClick={handleRemoveFile}
                type="button"
                disabled={isLoading}
              >
                Remove
              </button>
            </div>
          )}
        </div>
        <FileInput onFileSelect={handleFileSelect} isLocked={isLoading} />
        <PromptSubmitButton isLocked={isLocked} isLoading={isLoading} />
      </form>
    </section>
  );
}
