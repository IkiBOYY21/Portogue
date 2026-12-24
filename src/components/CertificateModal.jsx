import React, { useEffect, useRef, useId } from 'react';

const CertificateModal = ({ certificate, onClose }) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (certificate && !dialog.open) {
      dialog.showModal();
    } else if (!certificate && dialog.open) {
      dialog.close();
    }
  }, [certificate]);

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
        dialog.close();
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
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="admin-dialog glass text-light p-0 rounded-4"
      style={{ maxWidth: '640px' }}
      closedby="any"
      aria-labelledby={titleId}
      onClose={handleClose}
    >
      {certificate && (
        <div className="p-4">
          <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
            <div>
              <h1 id={titleId} className="h5 fw-bold text-white mb-1">
                {certificate.title}
              </h1>
              <p className="opacity-75 small mb-0">{certificate.issuer}</p>
            </div>
            <form method="dialog">
              <button
                type="submit"
                className="btn btn-outline-glow btn-sm rounded-circle"
                style={{ width: '36px', height: '36px' }}
                aria-label="Tutup pratinjau sertifikat"
                autoFocus
              >
                <i className="fas fa-times" aria-hidden="true"></i>
              </button>
            </form>
          </div>

          <div
            className="rounded-3 overflow-hidden mb-4 text-center"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <img
              src={certificate.img || '/dicoding.png'}
              alt={certificate.title}
              className="img-fluid"
              style={{ maxHeight: '60vh', objectFit: 'contain' }}
            />
          </div>

          <div className="d-flex justify-content-end gap-2 flex-wrap">
            {certificate.fileUrl && (
              <a
                href={certificate.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary-glow px-4 py-2 rounded-pill fw-semibold"
              >
                <i className="fas fa-external-link-alt me-2" aria-hidden="true"></i>
                Buka Dokumen / Kredensial
              </a>
            )}
            <form method="dialog">
              <button type="submit" className="btn btn-outline-glow px-4 py-2 rounded-pill">
                Tutup
              </button>
            </form>
          </div>
        </div>
      )}
    </dialog>
  );
};

export default CertificateModal;
