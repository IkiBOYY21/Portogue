import React, { useState, useEffect } from 'react';
import ImageInputField from './ImageInputField';

const ProfileContactEditor = ({ data, updateSection, notify }) => {
  const [brand, setBrand] = useState(data.brand);
  const [hero, setHero] = useState(data.hero);
  const [contact, setContact] = useState(data.contact);

  useEffect(() => {
    setBrand(data.brand);
    setHero(data.hero);
    setContact(data.contact);
  }, [data.brand, data.hero, data.contact]);

  const handleSave = (e) => {
    e.preventDefault();
    updateSection('brand', brand);
    updateSection('hero', hero);
    updateSection('contact', contact);
    notify('Profil, Hero, dan Kontak berhasil disimpan.');
  };

  return (
    <form onSubmit={handleSave}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="h4 fw-bold text-white mb-1">Profil, Hero & Kontak</h2>
          <p className="opacity-75 small mb-0">
            Ubah identitas brand, teks sambutan, foto profil, code snippet, dan tautan media sosial.
          </p>
        </div>
        <button type="submit" className="btn btn-primary-glow px-4 py-2 rounded-3 fw-bold">
          <i className="fas fa-save me-2" aria-hidden="true"></i>
          Simpan Perubahan
        </button>
      </div>

      <div className="row g-4">
        {/* Hero & Profil */}
        <div className="col-12 col-xl-7">
          <div className="glass p-4 rounded-4 h-100">
            <h3 className="h6 fw-bold text-uppercase mb-3" style={{ color: '#FF8A65', letterSpacing: '1px' }}>
              Bagian Hero & Profil
            </h3>

            <div className="row g-3">
              <div className="col-12 col-sm-8">
                <label htmlFor="hero-badge" className="form-label fw-semibold small text-light">
                  Badge Lokasi / Status
                </label>
                <input
                  id="hero-badge"
                  type="text"
                  className="form-control admin-input"
                  value={hero.badge}
                  onChange={(e) => setHero({ ...hero, badge: e.target.value })}
                  required
                />
              </div>
              <div className="col-12 col-sm-4">
                <label htmlFor="hero-floating-name" className="form-label fw-semibold small text-light">
                  Lencana Nama
                </label>
                <input
                  id="hero-floating-name"
                  type="text"
                  className="form-control admin-input"
                  value={hero.floatingName}
                  onChange={(e) => setHero({ ...hero, floatingName: e.target.value })}
                  required
                />
              </div>

              <div className="col-12">
                <label htmlFor="hero-title-prefix" className="form-label fw-semibold small text-light">
                  Judul Baris 1
                </label>
                <input
                  id="hero-title-prefix"
                  type="text"
                  className="form-control admin-input"
                  value={hero.titlePrefix}
                  onChange={(e) => setHero({ ...hero, titlePrefix: e.target.value })}
                  required
                />
              </div>

              <div className="col-12 col-sm-7">
                <label htmlFor="hero-title-suffix" className="form-label fw-semibold small text-light">
                  Judul Baris 2
                </label>
                <input
                  id="hero-title-suffix"
                  type="text"
                  className="form-control admin-input"
                  value={hero.titleSuffix}
                  onChange={(e) => setHero({ ...hero, titleSuffix: e.target.value })}
                  required
                />
              </div>

              <div className="col-12 col-sm-5">
                <label htmlFor="hero-title-highlight" className="form-label fw-semibold small text-light">
                  Kata Highlight (Oranye)
                </label>
                <input
                  id="hero-title-highlight"
                  type="text"
                  className="form-control admin-input"
                  value={hero.titleHighlight}
                  onChange={(e) => setHero({ ...hero, titleHighlight: e.target.value })}
                  required
                />
              </div>

              <div className="col-12">
                <label htmlFor="hero-desc" className="form-label fw-semibold small text-light">
                  Deskripsi Singkat (Bio)
                </label>
                <textarea
                  id="hero-desc"
                  rows={4}
                  className="form-control admin-input"
                  value={hero.description}
                  onChange={(e) => setHero({ ...hero, description: e.target.value })}
                  required
                />
              </div>

              <div className="col-12 col-sm-6">
                <label htmlFor="hero-btn-1" className="form-label fw-semibold small text-light">
                  Teks Tombol Utama
                </label>
                <input
                  id="hero-btn-1"
                  type="text"
                  className="form-control admin-input"
                  value={hero.primaryBtnText}
                  onChange={(e) => setHero({ ...hero, primaryBtnText: e.target.value })}
                />
              </div>

              <div className="col-12 col-sm-6">
                <label htmlFor="hero-btn-2" className="form-label fw-semibold small text-light">
                  Teks Tombol Sekunder
                </label>
                <input
                  id="hero-btn-2"
                  type="text"
                  className="form-control admin-input"
                  value={hero.secondaryBtnText}
                  onChange={(e) => setHero({ ...hero, secondaryBtnText: e.target.value })}
                />
              </div>

              <div className="col-12">
                <ImageInputField
                  label="Foto Profil Utama"
                  value={hero.profileImg}
                  onChange={(val) => setHero({ ...hero, profileImg: val })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Brand, Code Snippet & Kontak */}
        <div className="col-12 col-xl-5 d-flex flex-column gap-4">
          <div className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-uppercase mb-3" style={{ color: '#FF8A65', letterSpacing: '1px' }}>
              Brand & Kartu Kode
            </h3>
            <div className="row g-3">
              <div className="col-8">
                <label htmlFor="brand-name" className="form-label fw-semibold small text-light">
                  Nama Brand Navbar
                </label>
                <input
                  id="brand-name"
                  type="text"
                  className="form-control admin-input"
                  value={brand.name}
                  onChange={(e) => setBrand({ ...brand, name: e.target.value })}
                  required
                />
              </div>
              <div className="col-4">
                <label htmlFor="brand-dot" className="form-label fw-semibold small text-light">
                  Aksen
                </label>
                <input
                  id="brand-dot"
                  type="text"
                  className="form-control admin-input"
                  value={brand.accentDot}
                  onChange={(e) => setBrand({ ...brand, accentDot: e.target.value })}
                />
              </div>
              <div className="col-4">
                <label htmlFor="snippet-var" className="form-label fw-semibold small text-light">
                  Variabel
                </label>
                <input
                  id="snippet-var"
                  type="text"
                  className="form-control admin-input"
                  value={hero.statusVarName}
                  onChange={(e) => setHero({ ...hero, statusVarName: e.target.value })}
                />
              </div>
              <div className="col-4">
                <label htmlFor="snippet-val" className="form-label fw-semibold small text-light">
                  Nilai
                </label>
                <input
                  id="snippet-val"
                  type="text"
                  className="form-control admin-input"
                  value={hero.statusVarValue}
                  onChange={(e) => setHero({ ...hero, statusVarValue: e.target.value })}
                />
              </div>
              <div className="col-4">
                <label htmlFor="snippet-fn" className="form-label fw-semibold small text-light">
                  Fungsi()
                </label>
                <input
                  id="snippet-fn"
                  type="text"
                  className="form-control admin-input"
                  value={hero.statusAction}
                  onChange={(e) => setHero({ ...hero, statusAction: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label htmlFor="footer-text" className="form-label fw-semibold small text-light">
                  Teks Footer
                </label>
                <input
                  id="footer-text"
                  type="text"
                  className="form-control admin-input"
                  value={brand.footerText}
                  onChange={(e) => setBrand({ ...brand, footerText: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="glass p-4 rounded-4">
            <h3 className="h6 fw-bold text-uppercase mb-3" style={{ color: '#FF8A65', letterSpacing: '1px' }}>
              Bagian Kontak & Sosial Media
            </h3>
            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="contact-heading" className="form-label fw-semibold small text-light">
                  Judul Ajakan Kontak
                </label>
                <input
                  id="contact-heading"
                  type="text"
                  className="form-control admin-input"
                  value={contact.heading}
                  onChange={(e) => setContact({ ...contact, heading: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label htmlFor="contact-desc" className="form-label fw-semibold small text-light">
                  Deskripsi Kontak
                </label>
                <textarea
                  id="contact-desc"
                  rows={2}
                  className="form-control admin-input"
                  value={contact.description}
                  onChange={(e) => setContact({ ...contact, description: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label htmlFor="contact-email" className="form-label fw-semibold small text-light">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  className="form-control admin-input"
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                />
              </div>
              <div className="col-12 col-sm-6">
                <label htmlFor="contact-ig" className="form-label fw-semibold small text-light">
                  URL Instagram
                </label>
                <input
                  id="contact-ig"
                  type="url"
                  className="form-control admin-input"
                  value={contact.instagram}
                  onChange={(e) => setContact({ ...contact, instagram: e.target.value })}
                />
              </div>
              <div className="col-12 col-sm-6">
                <label htmlFor="contact-li" className="form-label fw-semibold small text-light">
                  URL LinkedIn
                </label>
                <input
                  id="contact-li"
                  type="url"
                  className="form-control admin-input"
                  value={contact.linkedin}
                  onChange={(e) => setContact({ ...contact, linkedin: e.target.value })}
                />
              </div>
              <div className="col-12 col-sm-6">
                <label htmlFor="contact-gh" className="form-label fw-semibold small text-light">
                  URL GitHub
                </label>
                <input
                  id="contact-gh"
                  type="url"
                  className="form-control admin-input"
                  value={contact.github}
                  onChange={(e) => setContact({ ...contact, github: e.target.value })}
                />
              </div>
              <div className="col-12 col-sm-6">
                <label htmlFor="contact-wa" className="form-label fw-semibold small text-light">
                  URL WhatsApp
                </label>
                <input
                  id="contact-wa"
                  type="url"
                  className="form-control admin-input"
                  value={contact.whatsapp}
                  onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default ProfileContactEditor;
