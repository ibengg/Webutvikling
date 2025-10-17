import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ModalLayout from "./ModalLayout";

describe("ModalLayout", () => {
  const mockOnClose = vi.fn();
  const defaultProps = {
    open: false,
    onClose: mockOnClose,
    children: <div>Modal content</div>,
  };

  beforeEach(() => {
    mockOnClose.mockClear();
    HTMLDialogElement.prototype.showModal = vi.fn(function (
      this: HTMLDialogElement,
    ) {
      this.open = true;
    });
    HTMLDialogElement.prototype.close = vi.fn(function (
      this: HTMLDialogElement,
    ) {
      this.open = false;
    });
  });

  it("renders without crashing", () => {
    render(<ModalLayout {...defaultProps} />);
    expect(screen.getByRole("dialog", { hidden: true })).toBeInTheDocument();
  });

  it("shows children when open", () => {
    render(<ModalLayout {...defaultProps} open={true} />);
    expect(screen.getByText("Modal content")).toBeInTheDocument();
  });

  it("calls close when closed", () => {
    const { rerender } = render(<ModalLayout {...defaultProps} open={true} />);
    const dialog = screen.getByRole("dialog", {
      hidden: true,
    }) as HTMLDialogElement;
    const closeSpy = vi.spyOn(dialog, "close");
    rerender(<ModalLayout {...defaultProps} open={false} />);
    expect(closeSpy).toHaveBeenCalled();
  });

  it("calls onClose when close button clicked", () => {
    render(<ModalLayout {...defaultProps} open={true} />);
    fireEvent.click(screen.getByLabelText("Close dialog"));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when backdrop clicked", () => {
    render(<ModalLayout {...defaultProps} open={true} />);
    fireEvent.click(screen.getByRole("dialog", { hidden: true }));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("does not call onClose when content clicked", () => {
    render(<ModalLayout {...defaultProps} open={true} />);
    fireEvent.click(screen.getByText("Modal content"));
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it("applies aria-label when provided", () => {
    render(
      <ModalLayout {...defaultProps} open={true} ariaLabel="Test modal" />,
    );
    expect(screen.getByRole("dialog", { hidden: true })).toHaveAttribute(
      "aria-label",
      "Test modal",
    );
  });

  it("has expected CSS classes", () => {
    render(<ModalLayout {...defaultProps} open={true} />);
    expect(screen.getByRole("dialog", { hidden: true })).toHaveClass(
      "modal-dialog",
    );
    const panel = screen
      .getByRole("dialog", { hidden: true })
      .querySelector(".modal-panel");
    expect(panel).toHaveClass("modal-panel");
  });
});
