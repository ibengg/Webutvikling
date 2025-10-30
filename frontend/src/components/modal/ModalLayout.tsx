import React, { useEffect, useRef } from "react";
import "./ModalLayout.css";

type ModalLayoutProps = {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  ariaLabel?: string;
};

export default function ModalLayout({
  open,
  onClose,
  children,
  ariaLabel,
}: ModalLayoutProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      prevFocus.current = (document.activeElement as HTMLElement) ?? null;
      try {
        dialog.showModal();
      } catch {
        /* */
      }
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    function handleClose() {
      document.documentElement.style.overflow = "";
      prevFocus.current?.focus?.();
    }
    dialog?.addEventListener("close", handleClose);
    return () => dialog?.removeEventListener("close", handleClose);
  }, []);

  const onBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClick={onBackdropClick}
      aria-label={ariaLabel}
      className="modal-dialog"
    >
      <div role="document" className="modal-panel">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="modal-close"
        >
          x
        </button>
        <div className="modal-content">{children}</div>
      </div>
    </dialog>
  );
}
