import React, { useEffect, useRef, useId } from 'react';

const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
}) => {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers without closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close('cancel');
      }
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const result = dialog.returnValue;
    dialog.returnValue = '';
    if (result === 'confirm') {
      onConfirm();
    } else {
      onCancel();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="admin-dialog glass text-light p-0 rounded-4"
      closedby="any"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
    >
      <div className="p-4">
        <h1 id={titleId} className="h5 fw-bold mb-2 text-white">
          {title}
        </h1>
        <p id={descId} className="opacity-75 mb-4 small lh-base">
          {message}
        </p>
        <form method="dialog" className="d-flex justify-content-end gap-2">
          <button
            type="submit"
            value="cancel"
            className="btn btn-outline-glow px-3 py-2 rounded-3"
            autoFocus
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            value="confirm"
            className={`btn px-3 py-2 rounded-3 fw-semibold ${
              confirmVariant === 'danger' ? 'btn-danger' : 'btn-primary-glow'
            }`}
          >
            {confirmLabel}
          </button>
        </form>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
