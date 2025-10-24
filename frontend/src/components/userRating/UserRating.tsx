import { useState, useEffect } from "react";
import StarRating from "../starRating/StarRating";
import ReviewForm from "../reviewForm/ReviewForm";
import BasicButton from "../button/BasicButton";
import "./UserRating.css";
import { useUserMovieList } from "../../context/UserMovieListProvider";

interface UserRatingProps {
  movieId: string;
  initialRating?: number;
  initialReview?: string;
  maxStars?: number;
  maxReviewLength?: number;
  onSubmit?: (rating: number, review: string) => void;
  onDelete?: () => void;
}

export default function UserRating({
  movieId,
  initialRating = 0,
  initialReview = "",
  maxStars = 10,
  maxReviewLength = 200,
  onSubmit,
  onDelete,
}: UserRatingProps) {
  const { updateRating, updateReview, getStatus, toggleWatched, items } = useUserMovieList();
  const [rating, setRating] = useState<number>(initialRating);
  const [review, setReview] = useState<string>(initialReview);
  const [isEditing, setIsEditing] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const status = getStatus(movieId);
  const tmdbId = parseInt(movieId, 10);
  const existingItem = items.find(i => i.tmdbId === tmdbId);

  useEffect(() => {
    if (existingItem) {
      setRating(existingItem.rating ?? 0);
      setReview(existingItem.review ?? "");
      setHasSubmitted((existingItem.rating ?? 0) > 0 || !!existingItem.review);
    }
  }, [existingItem]);

  useEffect(() => {
    setIsEditing(!hasSubmitted);
  }, [hasSubmitted]);

  const handleRatingChange = (newRating: number) => setRating(newRating);

  const handleSubmit = async () => {
    try {
      if (!status.watched) {
        await toggleWatched(movieId, true);
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      if (rating > 0) {
        await updateRating(movieId, rating);
      }
      if (review.trim()) {
        await updateReview(movieId, review);
      }

      setHasSubmitted(true);
      setIsEditing(false);
      onSubmit?.(rating, review);
    } catch (error) {
      console.error("Error submitting rating:", error);
      alert("Failed to submit rating. Please try again.");
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (existingItem) {
      setRating(existingItem.rating ?? 0);
      setReview(existingItem.review ?? "");
    }
    setIsEditing(false);
  };

  const handleDelete = async () => {
    try {
      setRating(0);
      setReview("");
      
      if (existingItem?.rating) {
        await updateRating(movieId, 0);
      }
      if (existingItem?.review) {
        await updateReview(movieId, "");
      }
      
      setHasSubmitted(false);
      setIsEditing(true);
      onDelete?.();
    } catch (error) {
      console.error("Error deleting rating:", error);
    }
  };

  if (hasSubmitted && !isEditing) {
    return (
      <section className="user-rating user-rating--view-mode">
        <h3>Your rating & review</h3>
        
        {rating > 0 && (
          <div className="user-rating__display">
            <StarRating
              rating={rating}
              onRatingChange={() => {}}
              maxStars={maxStars}
              readonly={true}
            />
          </div>
        )}

        {review && (
          <div className="user-rating__review-display">
            <p>{review}</p>
          </div>
        )}

        <div className="user-rating__buttons">
          <BasicButton onClick={handleEdit} variant="primary">
            Edit
          </BasicButton>
          <BasicButton onClick={handleDelete} variant="secondary">
            Delete
          </BasicButton>
        </div>
      </section>
    );
  }

  return (
    <section className="user-rating user-rating--edit-mode">
      <h3>{hasSubmitted ? "Edit your rating & review" : "Rate & review this movie"}</h3>

      <StarRating
        rating={rating}
        onRatingChange={handleRatingChange}
        maxStars={maxStars}
      />

      <ReviewForm
        review={review}
        onReviewChange={setReview}
        maxLength={maxReviewLength}
        placeholder="Write your review..."
      />

      <div className="user-rating__buttons">
        <BasicButton
          onClick={handleSubmit}
          variant="primary"
          disabled={rating === 0 && review.trim() === ""}
        >
          {hasSubmitted ? "Save Changes" : "Submit"}
        </BasicButton>
        {hasSubmitted && (
          <BasicButton onClick={handleCancel} variant="secondary">
            Cancel
          </BasicButton>
        )}
      </div>
    </section>
  );
}