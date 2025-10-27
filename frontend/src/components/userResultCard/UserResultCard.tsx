import React from "react";
import "./UserResultCard.css";
import FollowButton from "../button/FollowButton";
import { type UserRow } from "../../hooks/useUserSearch";

export interface UserResultCardProps {
  row: UserRow;
  onOpen: () => void;
  onToggleFollow: (newState: boolean) => void;
}

const UserResultCard: React.FC<UserResultCardProps> = ({
  row,
  onOpen,
  onToggleFollow,
}) => {
  const displayName = row.user.name ?? row.user.email.split("@")[0];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen();
    }
  };

  return (
    <div
      className="user-card"
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="user-card__main">
        <div className="user-card__name">{displayName}</div>
        <div className="user-card__email">{row.user.email}</div>
      </div>

      <div className="user-card__meta">
        <div className="user-card__followers">
          {row.followersCount} followers
        </div>

        {/* Hindrer at klikk på knappen bobler og navigerer */}
        <div
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <FollowButton
            // Nøkkel sikrer at intern state resyncer dersom resultatlista endres eksternt
            key={`${row.user.id}-${row.isFollowing ? "1" : "0"}`}
            initialFollowState={row.isFollowing}
            onToggle={onToggleFollow}
          />
        </div>
      </div>
    </div>
  );
};

export default UserResultCard;
