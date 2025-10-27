import { useState } from "react";
import "./StarRating.css";

interface StarRatingProps {
  rating?: number;
  onRatingChange?: (rating: number) => void;
  maxStars?: number;
  readonly?: boolean;
}

const StarRating = ({
  rating = 0,
  onRatingChange,
  maxStars = 10,
  readonly = false,
}: StarRatingProps) => {
  const [hoveredStar, setHoveredStar] = useState<number>(0);

  const handleClick = (starIndex: number) => {
    if (!readonly && onRatingChange) onRatingChange(starIndex);
  };

  const handleMouseEnter = (starIndex: number) => {
    if (!readonly) setHoveredStar(starIndex);
  };

  const handleMouseLeave = () => {
    if (!readonly) setHoveredStar(0);
  };

  const getStarClass = (starIndex: number): string => {
    if (hoveredStar >= starIndex) return "hovered";
    if (!hoveredStar && rating >= starIndex) return "filled";
    return "empty";
  };

  return (
    <div className="star-rating">
      <label htmlFor="star-rating-textarea" className="star-rating__label">
        Your rating:
      </label>
      {[...Array(maxStars)].map((_, i) => {
        const starIndex = i + 1;
        return (
          <img
            key={starIndex}
            src="/star.svg"
            alt="star"
            className={`${getStarClass(starIndex)} ${readonly ? "readonly" : ""}`}
            onClick={() => handleClick(starIndex)}
            onMouseEnter={() => handleMouseEnter(starIndex)}
            onMouseLeave={handleMouseLeave}
          />
        );
      })}
      {rating > 0 && (
        <span className="rating-text">
          {rating}/{maxStars}
        </span>
      )}
    </div>
  );
};

export default StarRating;
