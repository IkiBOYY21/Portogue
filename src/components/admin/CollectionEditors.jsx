import React, { useState } from 'react';
import ImageInputField from './ImageInputField';
import ConfirmDialog from './ConfirmDialog';

// Shared list action buttons to avoid duplication across editors
const ItemActionButtons = ({ itemTitle, index, total, onMove, onEdit, onDelete }) => (
  <div className="d-flex align-items-center gap-1 flex-shrink-0">
    <button
      type="button"
      className="btn btn-outline-glow btn-sm px-2 py-1"
      onClick={() => onMove(index, -1)}
      disabled={index === 0}
      aria-label={`Geser ${itemTitle} ke atas`}
    >
      <i className="fas fa-arrow-up" aria-hidden="true"></i>
    </button>
    <button
      type="button"
      className="btn btn-outline-glow btn-sm px-2 py-1"
      onClick={() => onMove(index, 1)}
      disabled={index === total - 1}
      aria-label={`Geser ${itemTitle} ke bawah`}
    >
      <i className="fas fa-arrow-down" aria-hidden="true"></i>
    </button>
    <button
      type="button"
      className="btn btn-outline-glow btn-sm px-2 py-1"
      onClick={onEdit}
      aria-label={`Edit ${itemTitle}`}
    >
      <i className="fas fa-pen" aria-hidden="true"></i>
    </button>
    <button
      type="button"
      className="btn btn-outline-danger btn-sm px-2 py-1"
      onClick={onDelete}
      aria-label={`Hapus ${itemTitle}`}
    >
      <i className="fas fa-trash" aria-hidden="true"></i>
    </button>
  </div>
);

function reorderList(list, index, direction) {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(index, 1);
  next.splice(targetIndex, 0, moved);
  return next;
}

const EMPTY_PROJECT = {
  title: '',
  tag: 'Web Dev',
  tagVariant: 'accent',
  layout: 'normal',
  img: '',
  desc: '',
  link: '',
  demoUrl: '',
};

export const ProjectsEditor = ({ projects, updateSection, notify }) => {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    if (editingId) {
      updateSection('projects', (prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...form } : item))
      );
      notify(`Proyek "${form.title}" berhasil diperbarui.`);
    } else {
      updateSection('projects', (prev) => [
        ...prev,
        { id: `proj-${Date.now()}`, ...form },
      ]);
      notify(`Proyek "${form.title}" berhasil ditambahkan.`);
    }
    resetForm();
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateSection('projects', (prev) => prev.filter((p) => p.id !== deleteTarget.id));
    if (editingId === deleteTarget.id) resetForm();
    notify(`Proyek "${deleteTarget.title}" dihapus.`);
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold text-white mb-1">Kelola Proyek Pilihan</h2>
        <p className="opacity-75 small mb-0">
          Tambahkan karya baru, ubah deskripsi, atur ukuran Bento Grid, atau perbarui gambar proyek.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <form onSubmit={handleSubmit} className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-white mb-3">
              {editingId ? 'Edit Proyek' : 'Tambah Proyek Baru'}
            </h3>

            <div className="mb-3">
              <label htmlFor="proj-title" className="form-label fw-semibold small text-light">
                Judul Proyek <span aria-hidden="true">*</span>
              </label>
              <input
                id="proj-title"
                type="text"
                className="form-control admin-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Contoh: Aplikasi Kasir UMKM"
                required
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-6">
                <label htmlFor="proj-tag" className="form-label fw-semibold small text-light">
                  Kategori / Tag <span aria-hidden="true">*</span>
                </label>
                <input
                  id="proj-tag"
                  type="text"
                  className="form-control admin-input"
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  placeholder="UI/UX Design"
                  required
                />
              </div>
              <div className="col-6">
                <label htmlFor="proj-tag-color" className="form-label fw-semibold small text-light">
                  Warna Tag
                </label>
                <select
                  id="proj-tag-color"
                  className="form-select admin-input"
                  value={form.tagVariant}
                  onChange={(e) => setForm({ ...form, tagVariant: e.target.value })}
                >
                  <option value="accent">Oranye (Aksen)</option>
                  <option value="dark">Gelap (Netral)</option>
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="proj-layout" className="form-label fw-semibold small text-light">
                Ukuran Kartu Bento Grid
              </label>
              <select
                id="proj-layout"
                className="form-select admin-input"
                value={form.layout}
                onChange={(e) => setForm({ ...form, layout: e.target.value })}
              >
                <option value="normal">Normal (1x1)</option>
                <option value="large">Besar (2x2 - Utama)</option>
                <option value="wide">Lebar (2x1 - Memanjang)</option>
              </select>
            </div>

            <ImageInputField
              label="Gambar Cover Proyek"
              value={form.img}
              onChange={(val) => setForm({ ...form, img: val })}
            />

            <div className="mb-3">
              <label htmlFor="proj-desc" className="form-label fw-semibold small text-light">
                Deskripsi Proyek <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="proj-desc"
                rows={4}
                className="form-control admin-input"
                value={form.desc}
                onChange={(e) => setForm({ ...form, desc: e.target.value })}
                placeholder="Ceritakan tujuan, teknologi, dan fitur utama proyek..."
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="proj-link" className="form-label fw-semibold small text-light">
                Tautan Repository GitHub (Opsional)
              </label>
              <input
                id="proj-link"
                type="url"
                className="form-control admin-input"
                value={form.link || ''}
                onChange={(e) => setForm({ ...form, link: e.target.value })}
                placeholder="https://github.com/IkiBOYY21/nama-repo"
              />
            </div>

            <div className="mb-4">
              <label htmlFor="proj-demo-url" className="form-label fw-semibold small text-light">
                Tautan Website / Deploy (Opsional)
              </label>
              <input
                id="proj-demo-url"
                type="url"
                className="form-control admin-input"
                value={form.demoUrl || ''}
                onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
                placeholder="https://nama-proyek.netlify.app"
              />
              <div className="form-text text-light opacity-50 small mt-1">
                Jika diisi, tombol &quot;Kunjungi Website&quot; akan muncul di samping tombol Repository.
              </div>
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary-glow flex-grow-1 py-2 rounded-3 fw-bold">
                {editingId ? 'Simpan Perubahan' : 'Tambah Proyek'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline-glow px-3 py-2 rounded-3" onClick={resetForm}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="col-12 col-lg-7">
          <div className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-white mb-3">Daftar Proyek ({projects.length})</h3>
            {projects.length === 0 ? (
              <p className="opacity-50 small mb-0 py-4 text-center">Belum ada proyek. Tambahkan proyek pertama Anda.</p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="admin-list-item d-flex align-items-center justify-content-between gap-3 p-3 rounded-3"
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <img
                        src={proj.img || '/proyek2.png'}
                        alt=""
                        className="rounded-3 flex-shrink-0 object-fit-cover"
                        style={{ width: '64px', height: '48px', backgroundColor: 'rgba(255,255,255,0.05)' }}
                      />
                      <div className="min-w-0">
                        <div className="d-flex align-items-center gap-2 flex-wrap">
                          <span className="fw-bold text-white text-truncate">{proj.title}</span>
                          <span className="badge small" style={{ background: 'rgba(255,87,34,0.2)', color: '#FF8A65' }}>
                            {proj.tag}
                          </span>
                          <span className="badge bg-secondary bg-opacity-25 text-light small">
                            {proj.layout}
                          </span>
                        </div>
                        <div className="small opacity-75 text-truncate" style={{ maxWidth: '340px' }}>
                          {proj.desc}
                        </div>
                      </div>
                    </div>

                    <ItemActionButtons
                      itemTitle={proj.title}
                      index={idx}
                      total={projects.length}
                      onMove={(i, dir) => updateSection('projects', (prev) => reorderList(prev, i, dir))}
                      onEdit={() => {
                        setEditingId(proj.id);
                        setForm({ ...EMPTY_PROJECT, ...proj });
                      }}
                      onDelete={() => setDeleteTarget(proj)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Proyek?"
        message={`Proyek "${deleteTarget?.title || ''}" akan dihapus dari portofolio Anda.`}
        confirmLabel="Ya, Hapus"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

const EMPTY_CERT = { title: '', issuer: '', img: '', fileUrl: '' };

export const CertificatesEditor = ({ certificates, updateSection, notify }) => {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CERT);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_CERT);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    if (editingId) {
      updateSection('certificates', (prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...form } : item))
      );
      notify(`Sertifikat "${form.title}" berhasil diperbarui.`);
    } else {
      updateSection('certificates', (prev) => [
        ...prev,
        { id: `cert-${Date.now()}`, ...form },
      ]);
      notify(`Sertifikat "${form.title}" berhasil ditambahkan.`);
    }
    resetForm();
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateSection('certificates', (prev) => prev.filter((c) => c.id !== deleteTarget.id));
    if (editingId === deleteTarget.id) resetForm();
    notify(`Sertifikat "${deleteTarget.title}" dihapus.`);
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold text-white mb-1">Kelola Sertifikat</h2>
        <p className="opacity-75 small mb-0">
          Tambahkan sertifikat pelatihan, penghargaan, atau kompetensi beserta tautan PDF/kredensialnya.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <form onSubmit={handleSubmit} className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-white mb-3">
              {editingId ? 'Edit Sertifikat' : 'Tambah Sertifikat Baru'}
            </h3>

            <div className="mb-3">
              <label htmlFor="cert-title" className="form-label fw-semibold small text-light">
                Nama Sertifikat / Penghargaan <span aria-hidden="true">*</span>
              </label>
              <input
                id="cert-title"
                type="text"
                className="form-control admin-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Contoh: Belajar Dasar Pemrograman Web"
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="cert-issuer" className="form-label fw-semibold small text-light">
                Penerbit & Tahun <span aria-hidden="true">*</span>
              </label>
              <input
                id="cert-issuer"
                type="text"
                className="form-control admin-input"
                value={form.issuer}
                onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                placeholder="Contoh: Dicoding 2025"
                required
              />
            </div>

            <ImageInputField
              label="Thumbnail / Logo Sertifikat"
              value={form.img}
              onChange={(val) => setForm({ ...form, img: val })}
            />

            <div className="mb-4">
              <label htmlFor="cert-url" className="form-label fw-semibold small text-light">
                URL Kredensial / File PDF (Opsional)
              </label>
              <input
                id="cert-url"
                type="text"
                className="form-control admin-input"
                value={form.fileUrl}
                onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                placeholder="https://dicoding.com/certificates/... atau /file.pdf"
              />
              <div className="form-text text-light opacity-50 small mt-1">
                Jika dikosongkan, klik sertifikat akan menampilkan pratinjau gambar sertifikat.
              </div>
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary-glow flex-grow-1 py-2 rounded-3 fw-bold">
                {editingId ? 'Simpan Perubahan' : 'Tambah Sertifikat'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline-glow px-3 py-2 rounded-3" onClick={resetForm}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="col-12 col-lg-7">
          <div className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-white mb-3">Daftar Sertifikat ({certificates.length})</h3>
            {certificates.length === 0 ? (
              <p className="opacity-50 small mb-0 py-4 text-center">Belum ada sertifikat.</p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {certificates.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="admin-list-item d-flex align-items-center justify-content-between gap-3 p-3 rounded-3"
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <img
                        src={cert.img || '/dicoding.png'}
                        alt=""
                        className="rounded-3 flex-shrink-0 object-fit-cover"
                        style={{ width: '56px', height: '48px', backgroundColor: 'rgba(255,255,255,0.05)' }}
                      />
                      <div className="min-w-0">
                        <div className="fw-bold text-white text-truncate">{cert.title}</div>
                        <div className="small opacity-75 text-truncate">{cert.issuer}</div>
                      </div>
                    </div>

                    <ItemActionButtons
                      itemTitle={cert.title}
                      index={idx}
                      total={certificates.length}
                      onMove={(i, dir) => updateSection('certificates', (prev) => reorderList(prev, i, dir))}
                      onEdit={() => {
                        setEditingId(cert.id);
                        setForm({ ...EMPTY_CERT, ...cert });
                      }}
                      onDelete={() => setDeleteTarget(cert)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Sertifikat?"
        message={`Sertifikat "${deleteTarget?.title || ''}" akan dihapus dari portofolio Anda.`}
        confirmLabel="Ya, Hapus"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

const EMPTY_ORG_SLIDE = { title: '', desc: '', img: '' };

export const OrganizationEditor = ({ organization, updateSection, notify }) => {
  const [badge, setBadge] = useState(organization.badge || '');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ORG_SLIDE);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const slides = organization.slides || [];

  const handleSaveBadge = (e) => {
    e.preventDefault();
    updateSection('organization', (prev) => ({ ...prev, badge }));
    notify('Nama organisasi / badge berhasil disimpan.');
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_ORG_SLIDE);
  };

  const handleSubmitSlide = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    if (editingId) {
      updateSection('organization', (prev) => ({
        ...prev,
        slides: prev.slides.map((s) => (s.id === editingId ? { ...s, ...form } : s)),
      }));
      notify(`Slide organisasi "${form.title}" berhasil diperbarui.`);
    } else {
      updateSection('organization', (prev) => ({
        ...prev,
        slides: [...prev.slides, { id: `org-${Date.now()}`, ...form }],
      }));
      notify(`Slide organisasi "${form.title}" berhasil ditambahkan.`);
    }
    resetForm();
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateSection('organization', (prev) => ({
      ...prev,
      slides: prev.slides.filter((s) => s.id !== deleteTarget.id),
    }));
    if (editingId === deleteTarget.id) resetForm();
    notify(`Slide "${deleteTarget.title}" dihapus.`);
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold text-white mb-1">Kelola Pengalaman Organisasi</h2>
        <p className="opacity-75 small mb-0">
          Atur badge organisasi dan kelola daftar slide kegiatan yang tampil di carousel.
        </p>
      </div>

      {/* Badge organisasi */}
      <form onSubmit={handleSaveBadge} className="glass p-4 rounded-4 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-sm-8 col-md-6">
            <label htmlFor="org-badge" className="form-label fw-semibold small text-light">
              Label Badge Organisasi (misal: BP2M Unnes)
            </label>
            <input
              id="org-badge"
              type="text"
              className="form-control admin-input"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
            />
          </div>
          <div className="col-12 col-sm-auto">
            <button type="submit" className="btn btn-primary-glow px-4 py-2 rounded-3 fw-bold" style={{ minHeight: '48px' }}>
              Simpan Badge
            </button>
          </div>
        </div>
      </form>

      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <form onSubmit={handleSubmitSlide} className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-white mb-3">
              {editingId ? 'Edit Slide Kegiatan' : 'Tambah Slide Kegiatan'}
            </h3>

            <div className="mb-3">
              <label htmlFor="org-title" className="form-label fw-semibold small text-light">
                Judul Kegiatan / Jabatan <span aria-hidden="true">*</span>
              </label>
              <input
                id="org-title"
                type="text"
                className="form-control admin-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Contoh: Ketua Panitia Seminar IT"
                required
              />
            </div>

            <ImageInputField
              label="Foto Dokumentasi Kegiatan"
              value={form.img}
              onChange={(val) => setForm({ ...form, img: val })}
            />

            <div className="mb-4">
              <label htmlFor="org-desc" className="form-label fw-semibold small text-light">
                Deskripsi Peran & Kegiatan <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="org-desc"
                rows={4}
                className="form-control admin-input"
                value={form.desc}
                onChange={(e) => setForm({ ...form, desc: e.target.value })}
                placeholder="Ceritakan kontribusi dan tanggung jawab Anda..."
                required
              />
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary-glow flex-grow-1 py-2 rounded-3 fw-bold">
                {editingId ? 'Simpan Perubahan' : 'Tambah Slide'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline-glow px-3 py-2 rounded-3" onClick={resetForm}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="col-12 col-lg-7">
          <div className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-white mb-3">Daftar Slide Organisasi ({slides.length})</h3>
            {slides.length === 0 ? (
              <p className="opacity-50 small mb-0 py-4 text-center">Belum ada slide organisasi.</p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {slides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="admin-list-item d-flex align-items-center justify-content-between gap-3 p-3 rounded-3"
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <img
                        src={slide.img || '/hima.jpeg'}
                        alt=""
                        className="rounded-3 flex-shrink-0 object-fit-cover"
                        style={{ width: '64px', height: '48px', backgroundColor: 'rgba(255,255,255,0.05)' }}
                      />
                      <div className="min-w-0">
                        <div className="fw-bold text-white text-truncate">{slide.title}</div>
                        <div className="small opacity-75 text-truncate" style={{ maxWidth: '340px' }}>
                          {slide.desc}
                        </div>
                      </div>
                    </div>

                    <ItemActionButtons
                      itemTitle={slide.title}
                      index={idx}
                      total={slides.length}
                      onMove={(i, dir) =>
                        updateSection('organization', (prev) => ({
                          ...prev,
                          slides: reorderList(prev.slides, i, dir),
                        }))
                      }
                      onEdit={() => {
                        setEditingId(slide.id);
                        setForm({ ...EMPTY_ORG_SLIDE, ...slide });
                      }}
                      onDelete={() => setDeleteTarget(slide)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Slide Organisasi?"
        message={`Kegiatan "${deleteTarget?.title || ''}" akan dihapus dari slider organisasi.`}
        confirmLabel="Ya, Hapus"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

const EMPTY_EXPERIENCE = {
  organization: '',
  role: '',
  period: '',
  logo: '',
  desc: '',
};

export const ExperiencesEditor = ({ experiences, updateSection, notify }) => {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EXPERIENCE);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_EXPERIENCE);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.organization.trim()) return;

    if (editingId) {
      updateSection('experiences', (prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...form } : item))
      );
      notify(`Pengalaman di "${form.organization}" berhasil diperbarui.`);
    } else {
      updateSection('experiences', (prev) => [
        ...prev,
        { id: `exp-${Date.now()}`, ...form },
      ]);
      notify(`Pengalaman di "${form.organization}" berhasil ditambahkan.`);
    }
    resetForm();
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateSection('experiences', (prev) =>
      prev.filter((item) => item.id !== deleteTarget.id)
    );
    if (editingId === deleteTarget.id) resetForm();
    notify(`Pengalaman di "${deleteTarget.organization}" dihapus.`);
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold text-white mb-1">Kelola Pengalaman Kerja &amp; Brand</h2>
        <p className="opacity-75 small mb-0">
          Tambahkan riwayat kerja, magang, atau kolaborasi beserta logo instansi/brand (misal: Numanke, Sawjana Kopi).
        </p>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <form onSubmit={handleSubmit} className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-white mb-3">
              {editingId ? 'Edit Pengalaman' : 'Tambah Pengalaman Baru'}
            </h3>

            <div className="mb-3">
              <label htmlFor="exp-org" className="form-label fw-semibold small text-light">
                Nama Perusahaan / Brand / Instansi <span aria-hidden="true">*</span>
              </label>
              <input
                id="exp-org"
                type="text"
                className="form-control admin-input"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                placeholder="Contoh: Numanke, Sawjana Kopi"
                required
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-12 col-sm-7">
                <label htmlFor="exp-role" className="form-label fw-semibold small text-light">
                  Jabatan / Peran <span aria-hidden="true">*</span>
                </label>
                <input
                  id="exp-role"
                  type="text"
                  className="form-control admin-input"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="Contoh: UI/UX Designer"
                  required
                />
              </div>
              <div className="col-12 col-sm-5">
                <label htmlFor="exp-period" className="form-label fw-semibold small text-light">
                  Periode <span aria-hidden="true">*</span>
                </label>
                <input
                  id="exp-period"
                  type="text"
                  className="form-control admin-input"
                  value={form.period}
                  onChange={(e) => setForm({ ...form, period: e.target.value })}
                  placeholder="2023 - 2024"
                  required
                />
              </div>
            </div>

            <ImageInputField
              label="Logo Perusahaan / Brand"
              value={form.logo}
              onChange={(val) => setForm({ ...form, logo: val })}
              hint="Contoh: /logos/numanke.png, URL gambar, atau upload logo langsung."
            />

            <div className="mb-4">
              <label htmlFor="exp-desc" className="form-label fw-semibold small text-light">
                Deskripsi Tugas &amp; Pencapaian <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="exp-desc"
                rows={4}
                className="form-control admin-input"
                value={form.desc}
                onChange={(e) => setForm({ ...form, desc: e.target.value })}
                placeholder="Jelaskan tanggung jawab atau kontribusi Anda..."
                required
              />
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary-glow flex-grow-1 py-2 rounded-3 fw-bold">
                {editingId ? 'Simpan Perubahan' : 'Tambah Pengalaman'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline-glow px-3 py-2 rounded-3" onClick={resetForm}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="col-12 col-lg-7">
          <div className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-white mb-3">Daftar Pengalaman ({experiences.length})</h3>
            {experiences.length === 0 ? (
              <p className="opacity-50 small mb-0 py-4 text-center">Belum ada pengalaman kerja.</p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {experiences.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="admin-list-item d-flex align-items-center justify-content-between gap-3 p-3 rounded-3"
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <div
                        className="rounded-3 flex-shrink-0 d-flex align-items-center justify-content-center p-1"
                        style={{ width: '56px', height: '56px', backgroundColor: '#ffffff' }}
                      >
                        <img
                          src={exp.logo || '/React.png'}
                          alt=""
                          className="w-100 h-100 object-fit-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="d-flex align-items-center gap-2 flex-wrap">
                          <span className="fw-bold text-white text-truncate">{exp.organization}</span>
                          <span className="badge small" style={{ background: 'rgba(255,87,34,0.2)', color: '#FF8A65' }}>
                            {exp.period}
                          </span>
                        </div>
                        <div className="small text-light opacity-75 text-truncate">{exp.role}</div>
                      </div>
                    </div>

                    <ItemActionButtons
                      itemTitle={exp.organization}
                      index={idx}
                      total={experiences.length}
                      onMove={(i, dir) => updateSection('experiences', (prev) => reorderList(prev, i, dir))}
                      onEdit={() => {
                        setEditingId(exp.id);
                        setForm({ ...EMPTY_EXPERIENCE, ...exp });
                      }}
                      onDelete={() => setDeleteTarget(exp)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Pengalaman?"
        message={`Pengalaman di "${deleteTarget?.organization || ''}" akan dihapus dari portofolio Anda.`}
        confirmLabel="Ya, Hapus"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
