import React, { useEffect, useRef } from "react";
import "./modalLayout.css";

type ModalLayoutProps = {
    open: boolean;
    onClose: () => void;
    children: React.ReactNode;
    ariaLabel?: string;
};

export default function ModalLayout({ open, onClose, children, ariaLabel }: ModalLayoutProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const prevFocus = useRef<HTMLElement | null>(null);

    // Åpne/lukke kontrollert
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open && !dialog.open) {
            prevFocus.current = (document.activeElement as HTMLElement) ?? null;
            try { dialog.showModal(); } catch { /* empty */ }
            document.documentElement.style.overflow = "hidden";
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    // Rydd opp ved closing/unmount
    useEffect(() => {
        const dialog = dialogRef.current;
        function handleClose() {
            document.documentElement.style.overflow = "";
            prevFocus.current?.focus?.();
        }
        dialog?.addEventListener("close", handleClose);
        return () => dialog?.removeEventListener("close", handleClose);
    }, []);

    // ESC for å lukke
    useEffect(() => {
        const dialog = dialogRef.current;
        function onCancel(e: Event) {
            e.preventDefault();
            onClose();
        }
        dialog?.addEventListener("cancel", onCancel);
        return () => dialog?.removeEventListener("cancel", onCancel);
    }, [onClose]);

    // Klikk i backdrop
    const onBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
        const rect = (e.currentTarget as HTMLDialogElement).getBoundingClientRect();
        const outside =
            e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
        if (outside) onClose();
    };

    return (
        <dialog ref={dialogRef} onClick={onBackdropClick} aria-label={ariaLabel} className="modal-dialog" >
        <div role="document" className="modal-panel">
            <button type="button" onClick={onClose} aria-label="Lukk dialog" className="modal-close">×</button>
            <div className="modal-content">{children}</div>
        </div>
        </dialog>
    );
}
