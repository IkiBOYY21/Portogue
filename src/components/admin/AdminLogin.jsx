import React, { useState, useId } from 'react';

const AdminLogin = ({ onLogin, isSupabaseMode, isDefaultPin, onBackToSite }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const emailId = useId();
  const secretId = useId();
  const errorId = useId();
  const hintId = useId();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSupabaseMode) {
      if (!email.trim() || !password) {
        setError('Masukkan email dan password admin Supabase.');
        return;
      }
      setSubmitting(true);
      const res = await onLogin({ email: email.trim(), password });
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error || 'Email atau password salah.');
      }
      return;
    }

    if (!pin.trim()) {
      setError('Masukkan PIN admin terlebih dahulu.');
      return;
    }
    const res = await onLogin({ pin });
    if (!res.ok) {
      setError(res.error || 'PIN salah. Silakan coba lagi.');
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
          {isSupabaseMode
            ? 'Masuk menggunakan akun admin Supabase Auth agar perubahan tersinkronisasi ke database.'
            : 'Mode Lokal: Masukkan PIN untuk mengelola portofolio di browser ini.'}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          {isSupabaseMode && (
            <div className="mb-3">
              <label htmlFor={emailId} className="form-label fw-semibold small text-light">
                Email Admin <span aria-hidden="true">*</span>
              </label>
              <input
                id={emailId}
                name="email"
                type="email"
                className="form-control admin-input"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                autoComplete="email"
                autocorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                placeholder="admin@email.com"
                autoFocus
              />
            </div>
          )}

          <div className="mb-3">
            <label htmlFor={secretId} className="form-label fw-semibold small text-light">
              {isSupabaseMode ? 'Password' : 'PIN Admin'} <span aria-hidden="true">*</span>
            </label>
            <div className="input-group">
              <input
                id={secretId}
                name={isSupabaseMode ? 'password' : 'pin'}
                type={showSecret ? 'text' : 'password'}
                className="form-control admin-input"
                value={isSupabaseMode ? password : pin}
                onChange={(e) => {
                  if (isSupabaseMode) setPassword(e.target.value);
                  else setPin(e.target.value);
                  if (error) setError('');
                }}
                autoComplete="current-password"
                autocorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={`${hintId}${error ? ` ${errorId}` : ''}`}
                placeholder={isSupabaseMode ? 'Masukkan password...' : 'Masukkan PIN...'}
                autoFocus={!isSupabaseMode}
              />
              <button
                type="button"
                className="btn btn-outline-glow px-3"
                aria-pressed={showSecret}
                aria-label={showSecret ? 'Sembunyikan' : 'Tampilkan'}
                onClick={() => setShowSecret((v) => !v)}
              >
                <i className={`fas ${showSecret ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
              </button>
            </div>
            <div id={hintId} className="form-text text-light opacity-50 small mt-2">
              {isSupabaseMode
                ? 'Akun dibuat melalui Supabase Dashboard -> Authentication -> Users.'
                : isDefaultPin
                ? 'PIN default saat ini: admin123 (isi .env untuk mengaktifkan Supabase).'
                : 'Masukkan PIN admin yang telah Anda atur.'}
            </div>
            {error && (
              <div id={errorId} className="text-danger small mt-2 fw-semibold" role="alert" aria-live="polite">
                <i className="fas fa-exclamation-circle me-1" aria-hidden="true"></i>
                {error}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary-glow w-100 py-3 rounded-3 fw-bold mt-2"
          >
            {submitting ? 'Memverifikasi...' : 'Buka Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
