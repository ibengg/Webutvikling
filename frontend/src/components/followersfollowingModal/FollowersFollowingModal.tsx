import React from "react";
import ModalLayout from "../modal/ModalLayout";
import "./FollowersFollowingModal.css";
import "./../../index.css";
import { useNavigate } from "react-router-dom";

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
}

const FollowersFollowingModal: React.FC<FollowersFollowingModalProps> = ({
  isOpen,
  onClose,
  title,
  users,
}) => {
  const navigate = useNavigate();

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
                onClick={() => navigate(`/users/${encodeURIComponent(user.id)}`)}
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
