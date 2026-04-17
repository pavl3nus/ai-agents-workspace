import React, { useRef } from "react";
import "../styles/FileInput.css";
import "../styles/button.css"; 

interface FileInputProps {
  onFileSelect?: (file: File | null) => void;
  buttonText?: string;
  isLocked: boolean;
}

export default function FileInput({
  onFileSelect,
  buttonText = "+ IMG",
  isLocked,
}: FileInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect?.(file);
    } else {
      onFileSelect?.(null);
    }
  };

  return (
    <div className="file-input">
      <button
        className="btn"
        onClick={handleButtonClick}
        type="button"
        disabled={isLocked}
      >
        <span className="btn__text">{buttonText}</span>
      </button>
      <input
        type="file"
        accept=".jpg, .jpeg, .png"
        className="file-input__hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />
    </div>
  );
}