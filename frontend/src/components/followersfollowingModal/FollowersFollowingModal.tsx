import React from "react";
import ModalLayout from "../modal/ModalLayout";
import BasicButton from "../button/BasicButton";
import "./FollowersFollowingModal.css";

type User = {
  id: string;
  name: string | null;
  email: string | null;
};

type FollowersFollowingModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  users: User[];
  onUserClick: (userId: string) => void;
};

const FollowersFollowingModal: React.FC<FollowersFollowingModalProps> = ({
  isOpen,
  onClose,
  title,
  users,
  onUserClick,
}) => {
  return (
    <ModalLayout open={isOpen} onClose={onClose} ariaLabel={title}>
      <div className="followers-following-modal">
        <h2>{title}</h2>
        <ul className="user-list">
          {users.map((user) => (
            <li key={user.id} className="user-list-item">
              <span
                className="user-name"
                onClick={() => onUserClick(user.id)}
              >
                {user.name || user.email || "Unknown User"}
              </span>
            </li>
          ))}
        </ul>
        <BasicButton onClick={onClose} variant="primary" size="small">
          Close
        </BasicButton>
      </div>
    </ModalLayout>
  );
};

export default FollowersFollowingModal;