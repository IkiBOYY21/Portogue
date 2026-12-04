import React, { useState, useId } from 'react';

const AdminLogin = ({ onLogin, isDefaultPin, onBackToSite }) => {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const pinId = useId();
  const errorId = useId();
  const hintId = useId();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('Masukkan PIN admin terlebih dahulu.');
      return;
    }
    const ok = onLogin(pin);
    if (!ok) {
      setError('PIN salah. Silakan coba lagi.');
    }
  };

  return (
    <div className="admin-shell min-vh-100 d-flex align-items-center justify-content-center p-3 position-relative" style={{ zIndex: 10 }}>
      <div className="glass p-4 p-md-5 rounded-4 w-100" style={{ maxWidth: '440px' }}>
        <div className="d-flex align-items-center justify-content-between mb-4">
          <span className="fw-bold fs-4 text-white">
            Portogue<span style={{ color: '#FF5722' }}>.</span>{' '}
            <span className="badge rounded-pill ms-1" style={{ background: 'rgba(255,87,34,0.2)', color: '#FF8A65', fontSize: '0.7rem' }}>
              Admin
            </span>
          </span>
          <button
            type="button"
            className="btn btn-outline-glow btn-sm px-3 py-2 rounded-pill"
            onClick={onBackToSite}
          >
            <i className="fas fa-arrow-left me-2" aria-hidden="true"></i>
            Ke Web
          </button>
        </div>

        <h1 className="h4 fw-bold text-white mb-2">Masuk ke Dashboard</h1>
        <p className="opacity-75 small mb-4">
          Kelola skill, proyek, sertifikat, organisasi, dan profil portofolio Anda secara langsung.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor={pinId} className="form-label fw-semibold small text-light">
              PIN Admin <span aria-hidden="true">*</span>
            </label>
            <div className="input-group">
              <input
                id={pinId}
                name="pin"
                type={showPin ? 'text' : 'password'}
                className="form-control admin-input"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError('');
                }}
                autoComplete="current-password"
                autocorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={`${hintId}${error ? ` ${errorId}` : ''}`}
                placeholder="Masukkan PIN..."
                autoFocus
              />
              <button
                type="button"
                className="btn btn-outline-glow px-3"
                aria-pressed={showPin}
                aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                onClick={() => setShowPin((v) => !v)}
              >
                <i className={`fas ${showPin ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
              </button>
            </div>
            <div id={hintId} className="form-text text-light opacity-50 small mt-2">
              {isDefaultPin
                ? 'PIN default saat ini: admin123 (dapat diubah di menu Pengaturan).'
                : 'Masukkan PIN admin yang telah Anda atur.'}
            </div>
            {error && (
              <div id={errorId} className="text-danger small mt-2 fw-semibold" role="alert" aria-live="polite">
                <i className="fas fa-exclamation-circle me-1" aria-hidden="true"></i>
                {error}
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary-glow w-100 py-3 rounded-3 fw-bold mt-2">
            Buka Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
