import React from "react";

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
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="close-button" onClick={onClose}>
            &times;
          </button>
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
            <p>No users found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FollowersFollowingModal;
