import "../styles/button.css"; 

interface PromptSubmitButtonProps {
  isLocked: boolean;
  isLoading?: boolean;
}

export default function PromptSubmitButton({
  isLocked,
  isLoading = false,
}: PromptSubmitButtonProps) {
  return (
    <button
      className="btn submit-button"
      type="submit"
      disabled={isLocked}
    >
      <span className="btn__text">
        {isLoading ? "Wait..." : "GO!"}
      </span>
    </button>
  );
}