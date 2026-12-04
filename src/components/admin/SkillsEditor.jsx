import React, { useState } from 'react';
import ImageInputField from './ImageInputField';
import ConfirmDialog from './ConfirmDialog';

const SKILL_TABS = [
  { key: 'languages', label: 'Bahasa Pemrograman', type: 'pill' },
  { key: 'tools', label: 'Tools & Aplikasi', type: 'pill' },
  { key: 'technicalCapabilities', label: 'Kapabilitas Teknis', type: 'capability' },
  { key: 'personalCapabilities', label: 'Kapabilitas Personal', type: 'capability' },
];

const EMPTY_PILL = { name: '', icon: '', fullWidth: false };
const EMPTY_CAP = { title: '', desc: '', iconClass: 'fas fa-star' };

const SkillsEditor = ({ skills, updateSection, notify }) => {
  const [activeSubTab, setActiveSubTab] = useState('languages');
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(EMPTY_PILL);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const currentTabMeta = SKILL_TABS.find((t) => t.key === activeSubTab);
  const currentList = skills[activeSubTab] || [];

  const switchTab = (key) => {
    const meta = SKILL_TABS.find((t) => t.key === key);
    setActiveSubTab(key);
    setEditingId(null);
    setFormState(meta.type === 'pill' ? EMPTY_PILL : EMPTY_CAP);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormState(currentTabMeta.type === 'pill' ? EMPTY_PILL : EMPTY_CAP);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (currentTabMeta.type === 'pill') {
      if (!formState.name.trim()) return;
      if (editingId) {
        updateSection('skills', (prev) => ({
          ...prev,
          [activeSubTab]: prev[activeSubTab].map((item) =>
            item.id === editingId ? { ...item, ...formState } : item
          ),
        }));
        notify(`"${formState.name}" berhasil diperbarui.`);
      } else {
        const newItem = { id: `${activeSubTab}-${Date.now()}`, ...formState };
        updateSection('skills', (prev) => ({
          ...prev,
          [activeSubTab]: [...prev[activeSubTab], newItem],
        }));
        notify(`"${formState.name}" berhasil ditambahkan.`);
      }
    } else {
      if (!formState.title.trim()) return;
      if (editingId) {
        updateSection('skills', (prev) => ({
          ...prev,
          [activeSubTab]: prev[activeSubTab].map((item) =>
            item.id === editingId ? { ...item, ...formState } : item
          ),
        }));
        notify(`"${formState.title}" berhasil diperbarui.`);
      } else {
        const newItem = { id: `${activeSubTab}-${Date.now()}`, ...formState };
        updateSection('skills', (prev) => ({
          ...prev,
          [activeSubTab]: [...prev[activeSubTab], newItem],
        }));
        notify(`"${formState.title}" berhasil ditambahkan.`);
      }
    }
    resetForm();
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    if (currentTabMeta.type === 'pill') {
      setFormState({ name: item.name, icon: item.icon || '', fullWidth: Boolean(item.fullWidth) });
    } else {
      setFormState({ title: item.title, desc: item.desc || '', iconClass: item.iconClass || 'fas fa-star' });
    }
  };

  const handleMove = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= currentList.length) return;
    updateSection('skills', (prev) => {
      const nextArr = [...prev[activeSubTab]];
      const [moved] = nextArr.splice(index, 1);
      nextArr.splice(targetIndex, 0, moved);
      return { ...prev, [activeSubTab]: nextArr };
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateSection('skills', (prev) => ({
      ...prev,
      [activeSubTab]: prev[activeSubTab].filter((item) => item.id !== deleteTarget.id),
    }));
    if (editingId === deleteTarget.id) resetForm();
    notify(`"${deleteTarget.name || deleteTarget.title}" dihapus.`);
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="h4 fw-bold text-white mb-1">Kelola Keahlian & Kapabilitas</h2>
        <p className="opacity-75 small mb-0">
          Tambah, ubah, hapus, atau atur urutan skill dan kapabilitas yang tampil di portofolio.
        </p>
      </div>

      {/* Sub-navigation tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4" role="tablist" aria-label="Kategori Keahlian">
        {SKILL_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeSubTab === tab.key}
            className={`btn px-3 py-2 rounded-pill small fw-semibold ${
              activeSubTab === tab.key ? 'btn-primary-glow' : 'btn-outline-glow'
            }`}
            onClick={() => switchTab(tab.key)}
          >
            {tab.label} ({(skills[tab.key] || []).length})
          </button>
        ))}
      </div>

      <div className="row g-4">
        {/* Form tambah / edit */}
        <div className="col-12 col-lg-5">
          <form onSubmit={handleSubmit} className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-white mb-3">
              {editingId ? 'Edit Item' : `Tambah ${currentTabMeta.label}`}
            </h3>

            {currentTabMeta.type === 'pill' ? (
              <>
                <div className="mb-3">
                  <label htmlFor="skill-name" className="form-label fw-semibold small text-light">
                    Nama Skill / Tool <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="skill-name"
                    type="text"
                    className="form-control admin-input"
                    value={formState.name || ''}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="Contoh: TypeScript, Docker, Tailwind"
                    required
                  />
                </div>

                <ImageInputField
                  label="Ikon / Logo Skill"
                  value={formState.icon || ''}
                  onChange={(val) => setFormState({ ...formState, icon: val })}
                  hint="Path ikon di public/ (misal: /React.png), URL, atau upload gambar."
                />

                <div className="form-check mb-4">
                  <input
                    id="skill-fullwidth"
                    type="checkbox"
                    className="form-check-input"
                    checked={Boolean(formState.fullWidth)}
                    onChange={(e) => setFormState({ ...formState, fullWidth: e.target.checked })}
                  />
                  <label htmlFor="skill-fullwidth" className="form-check-label small text-light opacity-75">
                    Lebar penuh (Full width pill di grid 2 kolom)
                  </label>
                </div>
              </>
            ) : (
              <>
                <div className="mb-3">
                  <label htmlFor="cap-title" className="form-label fw-semibold small text-light">
                    Judul Kapabilitas <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="cap-title"
                    type="text"
                    className="form-control admin-input"
                    value={formState.title || ''}
                    onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                    placeholder="Contoh: Backend API Design"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="cap-desc" className="form-label fw-semibold small text-light">
                    Deskripsi Singkat <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="cap-desc"
                    rows={3}
                    className="form-control admin-input"
                    value={formState.desc || ''}
                    onChange={(e) => setFormState({ ...formState, desc: e.target.value })}
                    placeholder="Jelaskan keahlian ini secara ringkas..."
                    required
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="cap-icon" className="form-label fw-semibold small text-light">
                    Kelas Ikon FontAwesome
                  </label>
                  <div className="d-flex gap-2 align-items-center">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-3"
                      style={{
                        width: '48px',
                        height: '48px',
                        background: 'rgba(255,87,34,0.15)',
                        color: '#FF5722',
                        flexShrink: 0,
                      }}
                    >
                      <i className={formState.iconClass || 'fas fa-star'} aria-hidden="true"></i>
                    </span>
                    <input
                      id="cap-icon"
                      type="text"
                      className="form-control admin-input"
                      value={formState.iconClass || ''}
                      onChange={(e) => setFormState({ ...formState, iconClass: e.target.value })}
                      placeholder="fas fa-code"
                    />
                  </div>
                  <div className="form-text text-light opacity-50 small mt-1">
                    Contoh: fas fa-code, fas fa-layer-group, fas fa-database, fas fa-rocket
                  </div>
                </div>
              </>
            )}

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary-glow flex-grow-1 py-2 rounded-3 fw-bold">
                {editingId ? 'Simpan Perubahan' : 'Tambah Item'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-glow px-3 py-2 rounded-3"
                  onClick={resetForm}
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Daftar item */}
        <div className="col-12 col-lg-7">
          <div className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-white mb-3">Daftar {currentTabMeta.label}</h3>

            {currentList.length === 0 ? (
              <p className="opacity-50 small mb-0 py-4 text-center">
                Belum ada item di kategori ini. Tambahkan melalui formulir di samping.
              </p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {currentList.map((item, idx) => (
                  <div
                    key={item.id}
                    className="admin-list-item d-flex align-items-center justify-content-between gap-3 p-3 rounded-3"
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      {currentTabMeta.type === 'pill' ? (
                        <img
                          src={item.icon || '/React.png'}
                          alt=""
                          width="32"
                          height="32"
                          className="rounded-2 object-fit-contain flex-shrink-0"
                        />
                      ) : (
                        <div className="skill-icon-box flex-shrink-0" style={{ width: '40px', height: '40px' }}>
                          <i className={item.iconClass || 'fas fa-star'} aria-hidden="true"></i>
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="fw-bold text-white text-truncate">
                          {item.name || item.title}
                          {item.fullWidth && (
                            <span className="badge ms-2 small" style={{ background: 'rgba(255,87,34,0.2)', color: '#FF8A65' }}>
                              Full Width
                            </span>
                          )}
                        </div>
                        {item.desc && (
                          <div className="small opacity-75 text-truncate" style={{ maxWidth: '340px' }}>
                            {item.desc}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        className="btn btn-outline-glow btn-sm px-2 py-1"
                        onClick={() => handleMove(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Geser ${item.name || item.title} ke atas`}
                      >
                        <i className="fas fa-arrow-up" aria-hidden="true"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-glow btn-sm px-2 py-1"
                        onClick={() => handleMove(idx, 1)}
                        disabled={idx === currentList.length - 1}
                        aria-label={`Geser ${item.name || item.title} ke bawah`}
                      >
                        <i className="fas fa-arrow-down" aria-hidden="true"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-glow btn-sm px-2 py-1"
                        onClick={() => handleEdit(item)}
                        aria-label={`Edit ${item.name || item.title}`}
                      >
                        <i className="fas fa-pen" aria-hidden="true"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm px-2 py-1"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Hapus ${item.name || item.title}`}
                      >
                        <i className="fas fa-trash" aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Item Keahlian?"
        message={`Item "${deleteTarget?.name || deleteTarget?.title || ''}" akan dihapus dari daftar keahlian portofolio Anda.`}
        confirmLabel="Ya, Hapus"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default SkillsEditor;
