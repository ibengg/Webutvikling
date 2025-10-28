import React, { useState } from "react";

type UserRatingDropdownProps = {
  onEdit: () => void;
  onDelete: () => void;
};

const UserRatingDropdown: React.FC<UserRatingDropdownProps> = ({ onEdit, onDelete }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => {
    setIsOpen((prev) => !prev);
  };

  const closeDropdown = () => {
    setIsOpen(false);
  };

  const handleEdit = () => {
    setIsOpen(false);
    onEdit();
  };

  const handleDelete = () => {
    setIsOpen(false);
    onDelete();
  };

  return (
    <div
      className="user-rating__dropdown"
      onMouseLeave={closeDropdown} // Close dropdown when the cursor leaves
    >
      <button
        className="user-rating__dropdown-btn"
        onClick={toggleDropdown}
        aria-label="Options"
      >
        Edit
      </button>
      {isOpen && (
        <div className="user-rating__dropdown-menu">
          <button
            className="user-rating__dropdown-item"
            onClick={handleEdit}
          >
            Edit
          </button>
          <button
            className="user-rating__dropdown-item"
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default UserRatingDropdown;