import React from "react";
import ModalLayout from "../modal/ModalLayout";
import "./FollowersFollowingModal.css";
import "./../../index.css";

interface User {
  id: string;
  name: string;
  email: string;
}

interface FollowersFollowingModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  users: User[];
  onUserClick: (userId: string) => void;
}

const FollowersFollowingModal: React.FC<FollowersFollowingModalProps> = ({
  isOpen,
  onClose,
  title,
  users,
  onUserClick,
}) => {
  console.log("Users passed to modal:", users);
  if (!isOpen) return null;

  return (
    <ModalLayout open={isOpen} onClose={onClose}>
      <div className="modal-header">
        <h2 className="modal-title">{title}</h2>
      </div>
      <div className="modal-body">
        {users.length > 0 ? (
          <ul className="user-list">
            {users.map((user) => (
              <li
                key={user.id}
                className="user-item"
                onClick={() => onUserClick(user.id)}
              >
                <div className="user-name">{user.name || "Unknown User"}</div>
                <div className="user-email">{user.email}</div>
              </li>
            ))}
          </ul>
        ) : (
            <p className="no-users">No users found.</p>
        )}
      </div>
    </ModalLayout>
  );
};

export default FollowersFollowingModal;
