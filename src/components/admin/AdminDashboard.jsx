import React, { useState, useRef } from 'react';
import ProfileContactEditor from './ProfileContactEditor';
import SkillsEditor from './SkillsEditor';
import {
  ProjectsEditor,
  CertificatesEditor,
  OrganizationEditor,
  ExperiencesEditor,
} from './CollectionEditors';
import ConfirmDialog from './ConfirmDialog';

const NAV_ITEMS = [
  { id: 'overview', label: 'Ringkasan', icon: 'fas fa-chart-pie' },
  { id: 'profile', label: 'Profil & Kontak', icon: 'fas fa-user-edit' },
  { id: 'skills', label: 'Keahlian', icon: 'fas fa-code' },
  { id: 'projects', label: 'Proyek', icon: 'fas fa-folder-open' },
  { id: 'experiences', label: 'Pengalaman Kerja', icon: 'fas fa-briefcase' },
  { id: 'certificates', label: 'Sertifikat', icon: 'fas fa-award' },
  { id: 'organization', label: 'Organisasi', icon: 'fas fa-users' },
  { id: 'settings', label: 'Pengaturan', icon: 'fas fa-cog' },
];

const AdminDashboard = ({
  data,
  saveError,
  syncStatus,
  isSupabaseMode,
  adminEmail,
  updateSection,
  replaceAllData,
  resetToDefault,
  onChangeCredential,
  onLogout,
  onBackToSite,
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState('');
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const fileInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  const notify = (message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3500);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Data portofolio berhasil diunduh sebagai JSON.');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        replaceAllData(parsed);
        notify('Data portofolio berhasil diimpor.');
      } catch {
        notify('File JSON tidak valid.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    const minLen = isSupabaseMode ? 6 : 4;
    if (newPin.length < minLen) {
      setPinMsg(`${isSupabaseMode ? 'Password' : 'PIN'} minimal ${minLen} karakter.`);
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg(`Konfirmasi ${isSupabaseMode ? 'password' : 'PIN'} tidak cocok.`);
      return;
    }
    const res = await onChangeCredential(newPin);
    if (!res.ok) {
      setPinMsg(res.error || 'Gagal memperbarui kredensial.');
      return;
    }
    setNewPin('');
    setConfirmPin('');
    setPinMsg('');
    notify(`${isSupabaseMode ? 'Password' : 'PIN'} admin berhasil diperbarui.`);
  };

  const getSyncBadge = () => {
    if (!isSupabaseMode) {
      return { text: 'Mode Lokal (localStorage)', bg: 'rgba(255, 255, 255, 0.08)', color: '#cbd5e1' };
    }
    if (syncStatus === 'saving') {
      return { text: 'Menyimpan ke Supabase...', bg: 'rgba(255, 193, 7, 0.2)', color: '#ffd54f' };
    }
    if (syncStatus === 'error') {
      return { text: 'Gagal Sinkronisasi', bg: 'rgba(220, 53, 69, 0.25)', color: '#f87171' };
    }
    return { text: 'Supabase Terhubung', bg: 'rgba(34, 197, 94, 0.2)', color: '#4ade80' };
  };
  const syncBadge = getSyncBadge();

  const totalSkills =
    (data.skills.languages?.length || 0) +
    (data.skills.tools?.length || 0) +
    (data.skills.technicalCapabilities?.length || 0) +
    (data.skills.personalCapabilities?.length || 0);

  return (
    <div className="admin-shell min-vh-100 position-relative" style={{ zIndex: 10 }}>
      {/* Top Bar */}
      <header className="glass-nav sticky-top py-3 px-3 px-lg-4">
        <div className="container-fluid d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="fw-bold fs-4 text-white">
              {data.brand.name}
              <span style={{ color: '#FF5722' }}>{data.brand.accentDot}</span>
            </span>
            <span className="badge rounded-pill px-3 py-2" style={{ background: 'rgba(255,87,34,0.2)', color: '#FF8A65' }}>
              Admin Dashboard
            </span>
            <span className="badge rounded-pill px-3 py-2" style={{ background: syncBadge.bg, color: syncBadge.color }}>
              {syncBadge.text}
            </span>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-glow btn-sm px-3 py-2 rounded-pill"
              onClick={onBackToSite}
            >
              <i className="fas fa-external-link-alt me-2" aria-hidden="true"></i>
              Lihat Website
            </button>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm px-3 py-2 rounded-pill"
              onClick={onLogout}
            >
              <i className="fas fa-sign-out-alt me-2" aria-hidden="true"></i>
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* Live status toast */}
      <div className="container-fluid px-3 px-lg-4 pt-3">
        {saveError && (
          <div className="alert alert-danger rounded-4 mb-3" role="alert">
            {saveError}
          </div>
        )}
        {toast && (
          <div
            className="admin-toast glass px-4 py-3 rounded-4 d-flex align-items-center gap-2 mb-3"
            role="status"
            aria-live="polite"
          >
            <i className="fas fa-check-circle" style={{ color: '#FF5722' }} aria-hidden="true"></i>
            <span className="text-white small fw-semibold">{toast}</span>
          </div>
        )}
      </div>

      <div className="container-fluid px-3 px-lg-4 py-3 pb-5">
        <div className="row g-4">
          {/* Sidebar Navigation */}
          <aside className="col-12 col-lg-3 col-xl-2">
            <nav aria-label="Menu Dashboard Admin" className="glass p-2 p-lg-3 rounded-4 d-flex flex-lg-column gap-2 overflow-auto">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={activeTab === item.id ? 'page' : undefined}
                  className={`btn text-start d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-nowrap ${
                    activeTab === item.id ? 'btn-primary-glow fw-bold' : 'btn-outline-glow border-0 opacity-75'
                  }`}
                >
                  <i className={item.icon} style={{ width: '18px', textAlign: 'center' }} aria-hidden="true"></i>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="col-12 col-lg-9 col-xl-10">
            {activeTab === 'overview' && (
              <div>
                <div className="mb-4">
                  <h1 className="h3 fw-bold text-white mb-1">Selamat Datang di Dashboard Admin</h1>
                  <p className="opacity-75 small mb-0">
                    Semua perubahan otomatis tersimpan di browser dan langsung tampil di halaman portofolio.
                  </p>
                </div>

                {/* Stats Grid */}
                <div className="row g-3 mb-4">
                  <div className="col-6 col-md-3">
                    <div className="glass p-4 rounded-4 h-100">
                      <div className="small opacity-75 mb-1">Total Keahlian</div>
                      <div className="display-6 fw-bold text-white">{totalSkills}</div>
                      <button
                        type="button"
                        className="btn btn-link p-0 small text-decoration-none mt-2"
                        style={{ color: '#FF8A65' }}
                        onClick={() => setActiveTab('skills')}
                      >
                        Kelola Skill &rarr;
                      </button>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="glass p-4 rounded-4 h-100">
                      <div className="small opacity-75 mb-1">Proyek Pilihan</div>
                      <div className="display-6 fw-bold text-white">{data.projects.length}</div>
                      <button
                        type="button"
                        className="btn btn-link p-0 small text-decoration-none mt-2"
                        style={{ color: '#FF8A65' }}
                        onClick={() => setActiveTab('projects')}
                      >
                        Kelola Proyek &rarr;
                      </button>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="glass p-4 rounded-4 h-100">
                      <div className="small opacity-75 mb-1">Sertifikat</div>
                      <div className="display-6 fw-bold text-white">{data.certificates.length}</div>
                      <button
                        type="button"
                        className="btn btn-link p-0 small text-decoration-none mt-2"
                        style={{ color: '#FF8A65' }}
                        onClick={() => setActiveTab('certificates')}
                      >
                        Kelola Sertifikat &rarr;
                      </button>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="glass p-4 rounded-4 h-100">
                      <div className="small opacity-75 mb-1">Slide Organisasi</div>
                      <div className="display-6 fw-bold text-white">{data.organization.slides.length}</div>
                      <button
                        type="button"
                        className="btn btn-link p-0 small text-decoration-none mt-2"
                        style={{ color: '#FF8A65' }}
                        onClick={() => setActiveTab('organization')}
                      >
                        Kelola Organisasi &rarr;
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="glass p-4 rounded-4">
                  <h2 className="h6 fw-bold text-white mb-3">Aksi Cepat & Cadangan Data</h2>
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-primary-glow px-3 py-2 rounded-3"
                      onClick={() => setActiveTab('projects')}
                    >
                      <i className="fas fa-plus me-2" aria-hidden="true"></i>
                      Tambah Proyek
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-glow px-3 py-2 rounded-3"
                      onClick={() => setActiveTab('skills')}
                    >
                      <i className="fas fa-plus me-2" aria-hidden="true"></i>
                      Tambah Skill
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-glow px-3 py-2 rounded-3"
                      onClick={handleExportJson}
                    >
                      <i className="fas fa-download me-2" aria-hidden="true"></i>
                      Export JSON
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-glow px-3 py-2 rounded-3"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <i className="fas fa-file-import me-2" aria-hidden="true"></i>
                      Import JSON
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json"
                      className="visually-hidden"
                      onChange={handleImportJson}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <ProfileContactEditor data={data} updateSection={updateSection} notify={notify} />
            )}

            {activeTab === 'skills' && (
              <SkillsEditor skills={data.skills} updateSection={updateSection} notify={notify} />
            )}

            {activeTab === 'projects' && (
              <ProjectsEditor projects={data.projects} updateSection={updateSection} notify={notify} />
            )}

            {activeTab === 'experiences' && (
              <ExperiencesEditor
                experiences={data.experiences || []}
                updateSection={updateSection}
                notify={notify}
              />
            )}

            {activeTab === 'certificates' && (
              <CertificatesEditor
                certificates={data.certificates}
                updateSection={updateSection}
                notify={notify}
              />
            )}

            {activeTab === 'organization' && (
              <OrganizationEditor
                organization={data.organization}
                updateSection={updateSection}
                notify={notify}
              />
            )}

            {activeTab === 'settings' && (
              <div className="row g-4">
                <div className="col-12 col-lg-6">
                  <form onSubmit={handlePinSubmit} className="glass p-4 rounded-4 h-100">
                    <h2 className="h5 fw-bold text-white mb-2">
                      {isSupabaseMode ? 'Ubah Password Admin' : 'Ubah PIN Admin'}
                    </h2>
                    <p className="opacity-75 small mb-3">
                      {isSupabaseMode
                        ? `Masuk sebagai ${adminEmail || 'Admin Supabase'}. Perbarui password akun Anda di sini.`
                        : 'Amankan akses dashboard dengan PIN pribadi Anda.'}
                    </p>

                    <div className="mb-3">
                      <label htmlFor="new-pin" className="form-label fw-semibold small text-light">
                        {isSupabaseMode ? 'Password Baru' : 'PIN Baru'}
                      </label>
                      <input
                        id="new-pin"
                        type="password"
                        className="form-control admin-input"
                        value={newPin}
                        onChange={(e) => {
                          setNewPin(e.target.value);
                          setPinMsg('');
                        }}
                        autoComplete="new-password"
                        minLength={isSupabaseMode ? 6 : 4}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="confirm-pin" className="form-label fw-semibold small text-light">
                        {isSupabaseMode ? 'Konfirmasi Password Baru' : 'Konfirmasi PIN Baru'}
                      </label>
                      <input
                        id="confirm-pin"
                        type="password"
                        className="form-control admin-input"
                        value={confirmPin}
                        onChange={(e) => {
                          setConfirmPin(e.target.value);
                          setPinMsg('');
                        }}
                        autoComplete="new-password"
                        minLength={isSupabaseMode ? 6 : 4}
                        required
                      />
                    </div>
                    {pinMsg && (
                      <div className="text-danger small mb-3" role="alert">
                        {pinMsg}
                      </div>
                    )}
                    <button type="submit" className="btn btn-primary-glow px-4 py-2 rounded-3 fw-bold">
                      {isSupabaseMode ? 'Simpan Password Baru' : 'Simpan PIN Baru'}
                    </button>
                  </form>
                </div>

                <div className="col-12 col-lg-6">
                  <div className="glass p-4 rounded-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <h2 className="h5 fw-bold text-white mb-2">Cadangkan & Reset Data</h2>
                      <p className="opacity-75 small mb-4">
                        Unduh seluruh konten portofolio sebagai file JSON untuk cadangan, atau kembalikan semua konten ke pengaturan awal.
                      </p>
                      <div className="d-flex flex-wrap gap-2 mb-4">
                        <button
                          type="button"
                          className="btn btn-outline-glow px-3 py-2 rounded-3"
                          onClick={handleExportJson}
                        >
                          <i className="fas fa-download me-2" aria-hidden="true"></i>
                          Export JSON
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-glow px-3 py-2 rounded-3"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <i className="fas fa-file-import me-2" aria-hidden="true"></i>
                          Import JSON
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 border-top border-secondary border-opacity-25">
                      <button
                        type="button"
                        className="btn btn-outline-danger px-4 py-2 rounded-3 fw-semibold"
                        onClick={() => setResetDialogOpen(true)}
                      >
                        <i className="fas fa-undo me-2" aria-hidden="true"></i>
                        Reset ke Data Awal
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      <ConfirmDialog
        open={resetDialogOpen}
        title="Reset Semua Konten Portofolio?"
        message="Semua perubahan yang Anda buat di dashboard akan dikembalikan ke data awal bawaan. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, Reset Semua"
        onConfirm={() => {
          resetToDefault();
          setResetDialogOpen(false);
          notify('Semua data portofolio berhasil dikembalikan ke default.');
        }}
        onCancel={() => setResetDialogOpen(false)}
      />
    </div>
  );
};

export default AdminDashboard;
