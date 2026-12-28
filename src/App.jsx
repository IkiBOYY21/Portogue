import React, { useEffect, useRef, useState } from 'react';
import './index.css';
import { usePortfolioData, useAdminAuth } from './hooks/usePortfolioData';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import CertificateModal from './components/CertificateModal';

const App = () => {
  const canvasRef = useRef(null);

  const { data, saveError, syncStatus, updateSection, replaceAllData, resetToDefault } = usePortfolioData();
  const {
    isAuthenticated,
    authLoading,
    adminEmail,
    isSupabaseMode,
    login,
    logout,
    changeCredential,
    isUsingDefaultPin,
  } = useAdminAuth();

  const [isAdminRoute, setIsAdminRoute] = useState(() => window.location.hash === '#/admin');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('home');
  const [fuelIndex, setFuelIndex] = useState(0);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [projectFilter, setProjectFilter] = useState('Semua');
  const [isSliderPaused, setIsSliderPaused] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  useEffect(() => {
    const onHashChange = () => {
      setIsAdminRoute(window.location.hash === '#/admin');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const backToSite = () => {
    window.location.hash = '';
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // State untuk efek interaktif 3D Tilt pada foto
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMoveTilt = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -15;
    const rotateY = ((x - centerX) / centerX) * 15;

    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeaveTilt = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Track scroll progress & active navbar section
  useEffect(() => {
    if (isAdminRoute) return;

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setScrollProgress(progress);

      const sections = ['home', 'skills', 'projects', 'experience', 'contact'];
      const offset = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= offset) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isAdminRoute]);

  const handleCardSpotlight = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const handleCardSpotlightLeave = (e) => {
    e.currentTarget.style.setProperty('--mx', '-999px');
    e.currentTarget.style.setProperty('--my', '-999px');
  };

  const fuelOptions = [data.hero.statusVarValue || 'Kopi', 'Lo-Fi', 'Matcha', 'Debug Mode'];
  const currentFuel = fuelOptions[fuelIndex % fuelOptions.length];

  const projectCategories = ['Semua', ...Array.from(new Set(data.projects.map((p) => p.tag).filter(Boolean)))];
  const visibleProjects =
    projectFilter === 'Semua'
      ? data.projects
      : data.projects.filter((p) => p.tag === projectFilter);

  const handleCopyEmail = async () => {
    if (!data.contact.email) return;
    try {
      await navigator.clipboard.writeText(data.contact.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${data.contact.email}`;
    }
  };

  // Animasi reveal saat scroll (dijalankan ulang saat kembali dari halaman admin atau data berubah)
  useEffect(() => {
    if (isAdminRoute) return;

    const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    const revealOptions = { threshold: 0.15, rootMargin: '0px 0px -50px 0px' };

    const revealOnScroll = new IntersectionObserver(function (entries, observer) {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      });
    }, revealOptions);

    reveals.forEach((reveal) => revealOnScroll.observe(reveal));
    return () => reveals.forEach((reveal) => revealOnScroll.unobserve(reveal));
  }, [isAdminRoute, data, projectFilter]);

  // Data slide organisasi dari state dinamis
  const orgSlides = data.organization?.slides || [];
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (orgSlides.length > 0 && currentSlide >= orgSlides.length) {
      setCurrentSlide(0);
    }
  }, [orgSlides.length, currentSlide]);

  const nextSlide = () => {
    if (orgSlides.length === 0) return;
    setCurrentSlide((prev) => (prev >= orgSlides.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    if (orgSlides.length === 0) return;
    setCurrentSlide((prev) => (prev <= 0 ? orgSlides.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (isAdminRoute || isSliderPaused || orgSlides.length <= 1) return;
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev >= orgSlides.length - 1 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(slideInterval);
  }, [isAdminRoute, isSliderPaused, orgSlides.length]);

  // --- LOGIKA MESH GRADIENT AURORA MENGKILAU & JELAS BERGERAK ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    let trailPoints = [
      { x: window.innerWidth / 2, y: window.innerHeight / 2, lerp: 0.1, r: 250 },
      { x: window.innerWidth / 2, y: window.innerHeight / 2, lerp: 0.05, r: 150 },
    ];

    let time = 0;

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      time += 0.0035;
      animationFrameId = requestAnimationFrame(animate);

      const w = canvas.width;
      const h = canvas.height;

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'screen';
      const maxDim = Math.max(w, h);

      const orbs = [
        { x: w * 0.4 + Math.sin(time * 0.8) * (w * 0.4), y: h * 0.6 + Math.cos(time * 0.6) * (h * 0.3), r: maxDim * 0.5, color: 'rgba(255, 87, 34, 0.45)' },
        { x: w * 0.6 + Math.cos(time * 0.7) * (w * 0.4), y: h * 0.4 + Math.sin(time * 0.9) * (h * 0.3), r: maxDim * 0.55, color: 'rgba(160, 32, 240, 0.4)' },
        { x: w * 0.5 + Math.sin(time * 1.1) * (w * 0.3), y: h * 0.5 + Math.cos(time * 1.2) * (h * 0.3), r: maxDim * 0.45, color: 'rgba(255, 64, 129, 0.35)' },
      ];

      orbs.forEach((orb) => {
        const bgGradient = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        bgGradient.addColorStop(0, orb.color);
        bgGradient.addColorStop(1, 'rgba(5, 5, 5, 0)');

        ctx.fillStyle = bgGradient;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      });

      trailPoints.forEach((p, index) => {
        let targetX = index === 0 ? mouse.x : trailPoints[index - 1].x;
        let targetY = index === 0 ? mouse.y : trailPoints[index - 1].y;

        p.x += (targetX - p.x) * p.lerp;
        p.y += (targetY - p.y) * p.lerp;

        const trailGradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        const opacity = 0.15 - index * 0.05;

        trailGradient.addColorStop(0, `rgba(255, 138, 101, ${opacity})`);
        trailGradient.addColorStop(1, 'rgba(5, 5, 5, 0)');

        ctx.fillStyle = trailGradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalCompositeOperation = 'source-over';
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const getProjectLayoutClass = (layout) => {
    if (layout === 'large') return 'bento-large';
    if (layout === 'wide') return 'bento-wide';
    return '';
  };

  return (
    <div className="ios-scroll-fix">
      <canvas
        ref={canvasRef}
        id="bg-canvas"
        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}
      ></canvas>

      {isAdminRoute ? (
        authLoading ? (
          <div className="min-vh-100 d-flex align-items-center justify-content-center position-relative" style={{ zIndex: 10 }}>
            <div className="glass px-4 py-3 rounded-4 text-light small">
              Memeriksa sesi admin...
            </div>
          </div>
        ) : isAuthenticated ? (
          <AdminDashboard
            data={data}
            saveError={saveError}
            syncStatus={syncStatus}
            isSupabaseMode={isSupabaseMode}
            adminEmail={adminEmail}
            updateSection={updateSection}
            replaceAllData={replaceAllData}
            resetToDefault={resetToDefault}
            onChangeCredential={changeCredential}
            onLogout={logout}
            onBackToSite={backToSite}
          />
        ) : (
          <AdminLogin
            onLogin={login}
            isSupabaseMode={isSupabaseMode}
            isDefaultPin={isUsingDefaultPin()}
            onBackToSite={backToSite}
          />
        )
      ) : (
        <>
          <div
            className="scroll-progress-bar"
            style={{ transform: `scaleX(${scrollProgress})` }}
            aria-hidden="true"
          ></div>

          <nav className="navbar navbar-expand-lg navbar-dark fixed-top glass-nav py-3">
            <div className="container">
              <a className="navbar-brand fw-bold fs-4" href="#">
                {data.brand.name}
                <span style={{ color: '#FF5722' }}>{data.brand.accentDot}</span>
              </a>

              <button
                className="navbar-toggler"
                type="button"
                onClick={toggleMenu}
                aria-expanded={isMobileMenuOpen}
                aria-label="Toggle navigation"
              >
                <span className="navbar-toggler-icon"></span>
              </button>

              <div className={`collapse navbar-collapse d-lg-flex ${isMobileMenuOpen ? 'show' : ''}`}>
                <ul className="navbar-nav ms-auto mb-auto mb-lg-0 gap-3 gap-lg-4 mt-4 mt-lg-0 align-items-lg-center">
                  <li className="nav-item">
                    <a
                      className={`nav-link text-light opacity-75 ${activeSection === 'home' ? 'active-nav' : ''}`}
                      href="#home"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Beranda
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      className={`nav-link text-light opacity-75 ${activeSection === 'skills' ? 'active-nav' : ''}`}
                      href="#skills"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Keahlian
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      className={`nav-link text-light opacity-75 ${activeSection === 'projects' ? 'active-nav' : ''}`}
                      href="#projects"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Karya
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      className={`nav-link text-light opacity-75 ${activeSection === 'experience' ? 'active-nav' : ''}`}
                      href="#experience"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Pengalaman
                    </a>
                  </li>
                </ul>

                <div className="mobile-contact-container d-lg-none mt-auto pt-4 pb-3 w-100 text-center">
                  <p className="opacity-75 small mb-3 fw-bold letter-spacing-1">HUBUNGI SAYA</p>
                  <div className="d-flex justify-content-center gap-4">
                    {data.contact.instagram && (
                      <a href={data.contact.instagram} target="_blank" rel="noreferrer" className="mobile-social-icon">
                        <i className="fab fa-instagram"></i>
                      </a>
                    )}
                    {data.contact.linkedin && (
                      <a href={data.contact.linkedin} target="_blank" rel="noreferrer" className="mobile-social-icon">
                        <i className="fab fa-linkedin-in"></i>
                      </a>
                    )}
                    {data.contact.github && (
                      <a href={data.contact.github} target="_blank" rel="noreferrer" className="mobile-social-icon">
                        <i className="fab fa-github"></i>
                      </a>
                    )}
                    {data.contact.whatsapp && (
                      <a href={data.contact.whatsapp} target="_blank" rel="noreferrer" className="mobile-social-icon">
                        <i className="fab fa-whatsapp"></i>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </nav>

          <section id="home" className="hero-section container">
            <div className="row align-items-center justify-content-between flex-column-reverse flex-lg-row w-100 mx-0">
              <div className="col-12 col-lg-7 mb-5 mb-lg-0 z-3 text-center text-lg-start d-flex flex-column align-items-center align-items-lg-start reveal-left pe-lg-4">
                <div
                  className="d-inline-block rounded-pill px-4 py-2 mb-4"
                  style={{ border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.03)' }}
                >
                  <span className="text-light opacity-75 small">
                    <i className="fas fa-map-marker-alt me-2" style={{ color: '#FF5722' }}></i>
                    {data.hero.badge}
                  </span>
                </div>

                <h1 className="hero-title fw-bold mb-4 text-white">
                  {data.hero.titlePrefix} <br className="d-none d-md-block" /> {data.hero.titleSuffix}{' '}
                  <span style={{ color: '#FF5722' }}>{data.hero.titleHighlight}</span>
                </h1>

                <p className="text-light opacity-75 mb-5 fs-5" style={{ maxWidth: '650px', lineHeight: '1.8' }}>
                  {data.hero.description}
                </p>

                <div className="d-flex flex-column flex-sm-row gap-3 mt-2 justify-content-center justify-content-lg-start">
                  <a href="#projects" className="btn px-4 py-3 rounded-pill fw-bold btn-primary-glow">
                    {data.hero.primaryBtnText}
                  </a>
                  <a href="#contact" className="btn px-4 py-3 rounded-pill fw-bold btn-outline-glow">
                    {data.hero.secondaryBtnText}
                  </a>
                </div>
              </div>

              {/* BAGIAN FOTO INTERAKTIF 3D TILT */}
              <div
                className="col-12 col-lg-4 position-relative z-1 mb-5 mb-lg-0 d-flex justify-content-center align-items-center hero-photo-col"
              >
                <div
                  className="glow-circle position-absolute pulse-glow"
                  style={{
                    top: '50%',
                    left: '50%',
                    width: '320px',
                    height: '320px',
                    background: 'radial-gradient(circle, rgba(255,87,34,0.4) 0%, rgba(5,5,5,0) 70%)',
                    borderRadius: '50%',
                    zIndex: 0,
                  }}
                ></div>

                <div
                  className="position-relative floating-photo"
                  onMouseMove={handleMouseMoveTilt}
                  onMouseLeave={handleMouseLeaveTilt}
                  style={{
                    zIndex: 5,
                    perspective: '1000px',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={data.hero.profileImg}
                    alt="Foto Profil"
                    className="img-fluid"
                    style={{
                      maxHeight: '480px',
                      filter: 'drop-shadow(0 20px 25px rgba(0,0,0,0.7))',
                      objectFit: 'contain',
                      transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                      transition: 'transform 0.1s ease-out',
                    }}
                  />

                  <div
                    className="position-absolute glass p-2 px-3 rounded-4 floating-card-1 d-flex align-items-center gap-2 shadow-lg"
                    style={{
                      top: '15%',
                      left: '-10%',
                      zIndex: 10,
                      border: '1px solid rgba(255,255,255,0.1)',
                      transform: `translateZ(30px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                      transition: 'transform 0.1s ease-out',
                    }}
                  >
                    <img src={data.hero.floatingIcon || '/React.png'} alt="" width="25" />
                    <span className="text-white fw-bold small">{data.hero.floatingName}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFuelIndex((prev) => prev + 1);
                    }}
                    title="Klik untuk ganti status"
                    className="position-absolute glass p-3 rounded-4 floating-card-2 shadow-lg text-start interactive-code-card"
                    style={{
                      bottom: '10%',
                      right: '-20%',
                      zIndex: 10,
                      border: '1px solid rgba(255,255,255,0.1)',
                      minWidth: '175px',
                      transform: `translateZ(50px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <small className="fw-bold" style={{ color: '#FF5722' }}>
                        {data.hero.statusLabel}
                      </small>
                      <small className="opacity-50" style={{ fontSize: '0.65rem' }}>
                        klik
                      </small>
                    </div>
                    <div className="font-monospace small text-light" style={{ fontSize: '0.75rem', lineHeight: '1.6' }}>
                      <span style={{ color: '#c678dd' }}>const</span>{' '}
                      <span style={{ color: '#e5c07b' }}>{data.hero.statusVarName}</span> ={' '}
                      <span style={{ color: '#98c379' }}>"{currentFuel}"</span>;
                      <br />
                      <span style={{ color: '#c678dd' }}>while</span> (
                      <span style={{ color: '#e5c07b' }}>{data.hero.statusVarName}</span>) {'{'}
                      <br />
                      &nbsp;&nbsp;<span style={{ color: '#61afef' }}>{data.hero.statusAction}</span>();
                      <br />
                      {'}'}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section id="skills" className="container pt-5 mt-5 z-1 position-relative">
            <p className="text-center mb-5 reveal section-subtitle">TEKNOLOGI &amp; TOOLS</p>

            <div className="row align-items-start mx-auto g-5 mb-5" style={{ maxWidth: '1100px' }}>
              <div className="col-12 col-md-6 reveal-left delay-100">
                <h5 className="fw-bold mb-4 opacity-75 text-center text-md-start">Bahasa Pemrograman</h5>
                <div className="skills-wrapper">
                  {data.skills.languages.map((skill) => (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => setSelectedSkill((prev) => (prev === skill.name ? '' : skill.name))}
                      aria-pressed={selectedSkill === skill.name}
                      className={`skill-pill ${skill.fullWidth ? 'full-width' : ''} ${selectedSkill === skill.name ? 'is-selected' : ''}`}
                    >
                      {skill.icon && <img src={skill.icon} alt={skill.name} className="skill-icon-img" />} {skill.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-12 col-md-6 reveal-right delay-200">
                <h5 className="fw-bold mb-4 opacity-75 text-center text-md-start">Tools &amp; Aplikasi</h5>
                <div className="skills-wrapper">
                  {data.skills.tools.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setSelectedSkill((prev) => (prev === tool.name ? '' : tool.name))}
                      aria-pressed={selectedSkill === tool.name}
                      className={`skill-pill ${tool.fullWidth ? 'full-width' : ''} ${selectedSkill === tool.name ? 'is-selected' : ''}`}
                    >
                      {tool.icon && <img src={tool.icon} alt={tool.name} className="skill-icon-img" />} {tool.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="row justify-content-center g-4 mt-2">
              <div className="col-12 col-lg-6 reveal-left delay-100">
                <div
                  className="skill-list-card spotlight-card"
                  onMouseMove={handleCardSpotlight}
                  onMouseLeave={handleCardSpotlightLeave}
                >
                  <h4 className="fw-bold mb-4">
                    <i className="fas fa-laptop-code me-3" style={{ color: '#FF5722' }}></i> Kapabilitas Teknis
                  </h4>
                  {data.skills.technicalCapabilities.map((cap) => (
                    <div key={cap.id} className="skill-item">
                      <div className="skill-icon-box">
                        <i className={cap.iconClass || 'fas fa-code'}></i>
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">{cap.title}</h6>
                        <p className="opacity-75 small mb-0">{cap.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-12 col-lg-6 reveal-right delay-200">
                <div
                  className="skill-list-card spotlight-card"
                  onMouseMove={handleCardSpotlight}
                  onMouseLeave={handleCardSpotlightLeave}
                >
                  <h4 className="fw-bold mb-4">
                    <i className="fas fa-user-tie me-3" style={{ color: '#FF5722' }}></i> Kapabilitas Personal
                  </h4>
                  {data.skills.personalCapabilities.map((cap) => (
                    <div key={cap.id} className="skill-item">
                      <div className="skill-icon-box">
                        <i className={cap.iconClass || 'fas fa-star'}></i>
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">{cap.title}</h6>
                        <p className="opacity-75 small mb-0">{cap.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section id="projects" className="container py-5 my-5">
            <h2 className="display-5 fw-bold mb-4 text-center reveal">
              Proyek <span style={{ color: '#FF5722' }}>Pilihan</span>
            </h2>

            <div className="d-flex justify-content-center flex-wrap gap-2 mb-5 reveal" role="group" aria-label="Filter kategori proyek">
              {projectCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setProjectFilter(cat)}
                  aria-pressed={projectFilter === cat}
                  className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold ${
                    projectFilter === cat ? 'btn-primary-glow' : 'btn-outline-glow'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="bento-grid">
              {visibleProjects.map((proj, idx) => {
                const isGithub = proj.link?.toLowerCase().includes('github.com');
                return (
                  <div
                    key={proj.id}
                    onMouseMove={handleCardSpotlight}
                    onMouseLeave={handleCardSpotlightLeave}
                    className={`bento-item spotlight-card ${projectFilter === 'Semua' ? getProjectLayoutClass(proj.layout) : ''} reveal active delay-${((idx % 3) + 1) * 100}`}
                  >
                    {proj.img && (
                      <img
                        src={proj.img}
                        alt={proj.title}
                        className="bento-img"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    )}
                    <span
                      className="bento-tag"
                      style={proj.tagVariant === 'dark' ? { background: '#333', color: '#fff' } : undefined}
                    >
                      {proj.tag}
                    </span>
                    <div className="bento-content mt-4">
                      {proj.layout === 'large' ? (
                        <h3 className="fw-bold fs-3 mb-3">{proj.title}</h3>
                      ) : (
                        <h4 className="fw-bold mb-2">{proj.title}</h4>
                      )}
                      <p className={`opacity-75 mb-0 ${proj.layout === 'large' ? 'lh-lg' : ''}`}>{proj.desc}</p>
                      {(proj.link || proj.demoUrl) && (
                        <div className="d-flex flex-wrap gap-2 mt-3">
                          {proj.link && (
                            <a
                              href={proj.link}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-outline-glow btn-sm rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2"
                            >
                              <i className={isGithub ? 'fab fa-github' : 'fas fa-code'} aria-hidden="true"></i>
                              <span>{isGithub ? 'Lihat Repository' : 'Lihat Proyek'}</span>
                            </a>
                          )}
                          {proj.demoUrl && (
                            <a
                              href={proj.demoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-primary-glow btn-sm rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2"
                            >
                              <i className="fas fa-globe" aria-hidden="true"></i>
                              <span>Kunjungi Website</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section id="experience" className="container py-5 my-5">
            {(data.experiences || []).length > 0 && (
              <div className="mb-5 pb-3">
                <p className="text-center mb-2 reveal section-subtitle">PENGALAMAN KERJA &amp; KOLABORASI</p>
                <h2 className="display-6 fw-bold mb-5 text-center reveal">
                  Pernah Berkontribusi di <span style={{ color: '#FF5722' }}>Instansi &amp; Brand</span>
                </h2>

                <div className="row g-4 justify-content-center">
                  {(data.experiences || []).map((exp, idx) => (
                    <div key={exp.id} className={`col-12 col-lg-6 reveal delay-${((idx % 2) + 1) * 100}`}>
                      <div
                        className="experience-logo-card spotlight-card p-4 rounded-4 h-100 d-flex flex-column flex-sm-row align-items-start gap-4"
                        onMouseMove={handleCardSpotlight}
                        onMouseLeave={handleCardSpotlightLeave}
                      >
                        <div className="experience-logo-frame">
                          <img
                            src={exp.logo || '/React.png'}
                            alt={`Logo ${exp.organization}`}
                          />
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                            <h4 className="fw-bold text-white mb-0">{exp.organization}</h4>
                            {exp.period && (
                              <span
                                className="badge rounded-pill px-3 py-2 small"
                                style={{ background: 'rgba(255, 87, 34, 0.18)', color: '#FF8A65' }}
                              >
                                {exp.period}
                              </span>
                            )}
                          </div>
                          <div className="fw-semibold small mb-2" style={{ color: '#FF8A65' }}>
                            {exp.role}
                          </div>
                          <p className="opacity-75 small mb-0 lh-lg">{exp.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="row g-4 g-lg-5 align-items-start">
              <div className="col-12 col-lg-5 z-1 reveal-left">
                <div className="d-flex justify-content-center justify-content-lg-start align-items-center mb-4 exp-col-header">
                  <h4 className="fw-bold mb-0" style={{ color: '#FF5722' }}>
                    <i className="fas fa-award me-3"></i> Sertifikat
                  </h4>
                </div>
                <div className="d-flex flex-column gap-3 gap-lg-4">
                  {data.certificates.map((cert) => (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className="cert-card p-3 rounded-4 border-start border-4 text-start w-100"
                    >
                      <img src={cert.img || '/dicoding.png'} alt={cert.title} className="cert-thumb" />
                      <div className="flex-grow-1 min-w-0">
                        <h6 className="fw-bold mb-1 text-white text-truncate">{cert.title}</h6>
                        <p className="opacity-75 small mb-0 text-light text-truncate">{cert.issuer}</p>
                      </div>
                      <i className="fas fa-eye opacity-50 ms-2 flex-shrink-0" aria-hidden="true"></i>
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-12 col-lg-7 z-1 reveal-right delay-200">
                <div className="d-flex justify-content-between align-items-center mb-4 exp-col-header">
                  <h4 className="fw-bold mb-0" style={{ color: '#FF5722' }}>
                    <i className="fas fa-users me-3"></i> Organisasi
                  </h4>
                  <span className="badge glass text-light opacity-75 px-3 py-2">{data.organization.badge}</span>
                </div>

                <div
                  className="slider-container shadow-lg"
                  tabIndex={0}
                  onMouseEnter={() => setIsSliderPaused(true)}
                  onMouseLeave={() => setIsSliderPaused(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft') prevSlide();
                    if (e.key === 'ArrowRight') nextSlide();
                  }}
                >
                  {orgSlides.length > 1 && (
                    <div className="slider-dots" role="tablist" aria-label="Pilih slide organisasi">
                      {orgSlides.map((slide, idx) => (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === currentSlide}
                          aria-label={`Slide ${idx + 1}: ${slide.title}`}
                          className={`slider-dot ${idx === currentSlide ? 'active' : ''}`}
                          onClick={() => setCurrentSlide(idx)}
                        />
                      ))}
                    </div>
                  )}

                  <button className="slider-btn prev" onClick={prevSlide} aria-label="Slide sebelumnya">
                    <i className="fas fa-chevron-left"></i>
                  </button>
                  <button className="slider-btn next" onClick={nextSlide} aria-label="Slide berikutnya">
                    <i className="fas fa-chevron-right"></i>
                  </button>

                  {orgSlides.map((slide, index) => (
                    <div key={slide.id} className={`slide-item ${index === currentSlide ? 'active' : ''}`}>
                      <img src={slide.img} alt={slide.title} />
                      <div className="slide-overlay">
                        <h4 className="fw-bold mb-3">{slide.title}</h4>
                        <p className="mb-0 opacity-75 lh-lg">{slide.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section id="contact" className="container py-5 my-5 reveal">
            <div className="glass p-4 p-md-5 mx-auto rounded-5 border-0 shadow-lg col-lg-10 text-center">
              <h2 className="display-6 fw-bold mb-4">{data.contact.heading}</h2>
              <p className="opacity-75 mb-5 mx-auto fs-5 lh-lg" style={{ maxWidth: '700px' }}>
                {data.contact.description}
              </p>
              <div className="d-flex justify-content-center gap-4 flex-wrap">
                {data.contact.instagram && (
                  <a href={data.contact.instagram} target="_blank" rel="noreferrer" className="social-icon">
                    <i className="fab fa-instagram"></i>
                  </a>
                )}
                {data.contact.linkedin && (
                  <a href={data.contact.linkedin} target="_blank" rel="noreferrer" className="social-icon">
                    <i className="fab fa-linkedin-in"></i>
                  </a>
                )}
                {data.contact.github && (
                  <a href={data.contact.github} target="_blank" rel="noreferrer" className="social-icon">
                    <i className="fab fa-github"></i>
                  </a>
                )}
                {data.contact.email && (
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    title={`Salin ${data.contact.email}`}
                    className="social-icon border-0"
                    aria-label={emailCopied ? 'Email disalin' : `Salin email ${data.contact.email}`}
                  >
                    <i className={`fas ${emailCopied ? 'fa-check' : 'fa-envelope'}`}></i>
                  </button>
                )}
                {data.contact.whatsapp && (
                  <a href={data.contact.whatsapp} target="_blank" rel="noreferrer" className="social-icon">
                    <i className="fab fa-whatsapp"></i>
                  </a>
                )}
              </div>
              {data.contact.email && (
                <p className="small opacity-75 mt-3 mb-0" role="status" aria-live="polite">
                  {emailCopied ? `Email "${data.contact.email}" berhasil disalin!` : data.contact.email}
                </p>
              )}
            </div>
          </section>

          <footer className="text-center py-4 opacity-50 mt-5 reveal">
            <p className="mb-0 small letter-spacing-1">{data.brand.footerText}</p>
          </footer>

          <CertificateModal
            certificate={selectedCert}
            onClose={() => setSelectedCert(null)}
          />
        </>
      )}
    </div>
  );
};

export default App;
