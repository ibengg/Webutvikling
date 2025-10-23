import React, { useEffect, useState } from "react";
import "./FollowButton.css";

export interface FollowButtonProps {
  /** Initial follow state */
  initialFollowState?: boolean;
  /** Called when follow state changes */
  onToggle?: (isFollowing: boolean) => void;
  /** Optional custom class name */
  className?: string;
  /** Disable the button */
  disabled?: boolean;
}

export const FollowButton: React.FC<FollowButtonProps> = ({
  initialFollowState = false,
  onToggle,
  className = "",
  disabled = false,
}) => {
  const [isFollowing, setIsFollowing] = useState(initialFollowState);

  useEffect(() => {
    setIsFollowing(initialFollowState);
  }, [initialFollowState]);

  const handleClick = () => {
    const newState = !isFollowing;
    setIsFollowing(newState);
    if (onToggle) onToggle(newState);
  };

  return (
    <button
      type="button"
      className={`follow-button ${
        isFollowing ? "follow-button--following" : "follow-button--follow"
      } ${className}`.trim()}
      onClick={handleClick}
      disabled={disabled}
    >
      {isFollowing ? "Following" : "Follow"}
    </button>
  );
};

export default FollowButton;
