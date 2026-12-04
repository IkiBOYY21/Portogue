import React, { useId, useState } from 'react';

function compressImageToDataUrl(file, maxWidth = 1000, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const ImageInputField = ({ label, value, onChange, hint = 'Masukkan path (misal: /proyek2.png), URL, atau upload file.' }) => {
  const inputId = useId();
  const fileId = useId();
  const hintId = useId();
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    try {
      if (file.size <= 150 * 1024) {
        const reader = new FileReader();
        reader.onload = () => onChange(reader.result);
        reader.readAsDataURL(file);
      } else {
        const compressed = await compressImageToDataUrl(file);
        onChange(compressed);
      }
    } catch (err) {
      setUploadError(err.message || 'Gagal memproses gambar.');
    }
    e.target.value = '';
  };

  return (
    <div className="admin-field mb-3">
      <label htmlFor={inputId} className="form-label fw-semibold small text-light">
        {label}
      </label>
      <div className="d-flex flex-column flex-sm-row gap-2 align-items-stretch align-items-sm-center">
        <input
          id={inputId}
          type="text"
          className="form-control admin-input flex-grow-1"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/nama-file.png atau https://..."
          aria-describedby={hintId}
        />
        <label
          htmlFor={fileId}
          className="btn btn-outline-glow px-3 py-2 rounded-3 d-inline-flex align-items-center justify-content-center gap-2 mb-0 text-nowrap"
          style={{ minHeight: '48px', cursor: 'pointer' }}
        >
          <i className="fas fa-upload" aria-hidden="true"></i>
          <span>Upload</span>
        </label>
        <input
          id={fileId}
          type="file"
          accept="image/*"
          className="visually-hidden"
          onChange={handleFileChange}
        />
      </div>
      <div id={hintId} className="form-text text-light opacity-50 small mt-1">
        {hint}
      </div>
      {uploadError && (
        <div className="text-danger small mt-1" role="alert">
          {uploadError}
        </div>
      )}
      {value && (
        <div className="mt-2 d-flex align-items-center gap-3 p-2 rounded-3 admin-preview-box">
          <img
            src={value}
            alt="Preview"
            className="rounded-2"
            style={{ width: '56px', height: '56px', objectFit: 'cover', backgroundColor: 'rgba(255,255,255,0.05)' }}
            onError={(e) => {
              e.target.style.opacity = '0.25';
            }}
          />
          <span className="small opacity-75 text-truncate" style={{ maxWidth: '280px' }}>
            {value.startsWith('data:') ? 'Gambar terupload (Base64)' : value}
          </span>
        </div>
      )}
    </div>
  );
};

export default ImageInputField;
