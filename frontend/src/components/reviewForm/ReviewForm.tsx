import React, { useState } from "react";
import "./ReviewForm.css";

interface ReviewFormProps {
  review?: string;
  onReviewChange: (review: string) => void;
  maxLength?: number;
  placeholder?: string;
}

const ReviewForm: React.FC<ReviewFormProps> = ({
  review = "",
  onReviewChange,
  maxLength = 200,
  placeholder = "Add your review here...",
}) => {
  const [localReview, setLocalReview] = useState(review);
  const remainingChars = maxLength - localReview.length;
  const isNearLimit = remainingChars <= 20;
  const isAtLimit = remainingChars === 0;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= maxLength) {
      setLocalReview(newValue);
      onReviewChange(newValue);
    }
  };

  const handleClear = () => {
    setLocalReview("");
    onReviewChange("");
  };

  return (
    <div className="review-form">
      <label htmlFor="review-textarea" className="review-form__label">
        Your review (optional):
      </label>

      <div className="review-form__textarea-wrapper">
        <textarea
          id="review-textarea"
          className={`review-form__textarea ${isAtLimit ? "review-form__textarea--limit" : ""}`}
          value={localReview}
          onChange={handleChange}
          placeholder={placeholder}
          rows={4}
        />

        {localReview.length > 0 && (
          <button
            type="button"
            className="review-form__clear-btn"
            onClick={handleClear}
            aria-label="Tøm anmeldelse"
          >
            ✕
          </button>
        )}
      </div>

      <div className="review-form__footer">
        <span
          className={`review-form__char-count ${isNearLimit ? "review-form__char-count--warning" : ""} ${isAtLimit ? "review-form__char-count--limit" : ""}`}
        >
          {localReview.length}/{maxLength} signs
        </span>
      </div>
    </div>
  );
};

export default ReviewForm;
