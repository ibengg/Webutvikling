import { useState, useEffect } from "react";
import StarRating from "../starRating/StarRating";
import ReviewForm from "../reviewForm/ReviewForm";
import BasicButton from "../button/BasicButton";
import "./UserRating.css";
import { useUserMovieList } from "../../context/userMovieListContext";
import { useAuth } from "../../context/authContext";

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
  initialRating,
  initialReview,
  maxStars = 5,
  maxReviewLength = 200,
  onSubmit,
  onDelete,
}: UserRatingProps) {
  const { isAuthenticated } = useAuth();
  const {
    items,
    updateRating,
    updateReview,
    toggleWatched,
    clearRating,
    getStatus,
  } = useUserMovieList();

  const tmdbId = parseInt(movieId, 10);

  const existingItem = items.find((i) => i.tmdbId === tmdbId);

  const [rating, setRating] = useState<number>(
    existingItem?.rating ?? initialRating ?? 0
  );
  const [review, setReview] = useState<string>(
    existingItem?.review ?? initialReview ?? ""
  );
  const [isEditing, setIsEditing] = useState(!existingItem);
  const [hasSubmitted, setHasSubmitted] = useState(
    !!existingItem?.rating || !!existingItem?.review
  );

  const status = getStatus(movieId);

  useEffect(() => {
    setRating(existingItem?.rating ?? initialRating ?? 0);
    setReview(existingItem?.review ?? initialReview ?? "");
    setHasSubmitted(!!existingItem?.rating || !!existingItem?.review);
    setIsEditing(!existingItem);
  }, [existingItem]);

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      alert("You must be logged in to rate and review movies.");
      return;
    }

    try {
      if (!status.watched) {
        await toggleWatched(movieId, true);
        await new Promise((r) => setTimeout(r, 300));
      }

      if (rating > 0) await updateRating(movieId, rating);
      if (review.trim()) await updateReview(movieId, review);

      setHasSubmitted(true);
      setIsEditing(false);
      onSubmit?.(rating, review);
    } catch (err) {
      console.error("Failed to submit rating/review", err);
    }
  };

  const handleDelete = async () => {
    if (!isAuthenticated) return;

    try {
      if (existingItem?.rating || existingItem?.review) {
        await clearRating(movieId);
      }

      setRating(0);
      setReview("");
      setHasSubmitted(false);
      setIsEditing(true);
      onDelete?.();
    } catch (err) {
      console.error("Failed to delete rating/review", err);
    }
  };

  if (!isAuthenticated) {
    return (
      <section className="user-rating">
        <p>You must log in to rate and review movies.</p>
      </section>
    );
  }

  const handleEdit = () => setIsEditing(true);
  const handleCancel = () => {
    setRating(existingItem?.rating ?? 0);
    setReview(existingItem?.review ?? "");
    setIsEditing(false);
  };

  if (hasSubmitted && !isEditing) {
    return (
      <section className="user-rating user-rating--view-mode">
      <h3>Your rating & review</h3>
        {rating > 0 && (
          <div className="user-rating__display">
            <StarRating rating={rating} maxStars={maxStars} readonly />
            <span
              className="user-rating__edit-link"
              onClick={handleEdit}
            >
              Edit review
            </span>
          </div>
        )}
        {review && (
          <div className="user-rating__review-display">
            <p>{review}</p>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="user-rating user-rating--edit-mode">
      <h3>
        {hasSubmitted
          ? "Edit your rating & review"
          : "Rate & review this movie"}
      </h3>
      <StarRating
        rating={rating}
        onRatingChange={setRating}
        maxStars={maxStars}
      />
      <ReviewForm
        review={review}
        onReviewChange={setReview}
        maxLength={maxReviewLength}
      />
      <div className="user-rating__buttons">
        <BasicButton
          onClick={handleSubmit}
          variant="success"
          disabled={rating === 0}
        >
          {hasSubmitted ? "Save Changes" : "Submit"}
        </BasicButton>
        {hasSubmitted && (
          <BasicButton onClick={handleDelete} variant="danger">
            Delete
          </BasicButton>
        )}
        {hasSubmitted && (
          <BasicButton onClick={handleCancel} variant="secondary">
            Cancel
          </BasicButton>
        )}
      </div>
    </section>
  );
}
