import { useState, useEffect, useCallback, useRef } from 'react';
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolioData';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const STORAGE_KEY = 'portogue_portfolio_data_v1';
const PIN_STORAGE_KEY = 'portogue_admin_pin_v1';
const AUTH_SESSION_KEY = 'portogue_admin_auth_v1';
const DEFAULT_ADMIN_PIN = 'admin123';

const DEFAULT_PROJECT_LINKS = Object.fromEntries(
  DEFAULT_PORTFOLIO_DATA.projects.map((p) => [p.id, p.link])
);

const BROKEN_PLACEHOLDER_CERTS = new Set([
  '/FILE-SERTIFIKAT-CTF.pdf',
  '/FILE-SERTIFIKAT-GEMASTIK.pdf',
  '/FILE-SERTIFIKAT-WEB.pdf',
]);

function mergeWithDefaults(parsed) {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_PORTFOLIO_DATA;

  const mergedProjects = Array.isArray(parsed.projects)
    ? parsed.projects.map((p) => ({
        ...p,
        link: p.link || DEFAULT_PROJECT_LINKS[p.id] || '',
        demoUrl: p.demoUrl || '',
      }))
    : DEFAULT_PORTFOLIO_DATA.projects;

  const mergedCertificates = Array.isArray(parsed.certificates)
    ? parsed.certificates.map((c) => ({
        ...c,
        fileUrl: BROKEN_PLACEHOLDER_CERTS.has(c.fileUrl) ? '' : c.fileUrl || '',
      }))
    : DEFAULT_PORTFOLIO_DATA.certificates;

  const hasPlaceholderExperiences =
    Array.isArray(parsed.experiences) &&
    parsed.experiences.some((e) => typeof e.role === 'string' && e.role.includes('(Lengkapi dari CV)'));

  const mergedExperiences =
    Array.isArray(parsed.experiences) && !hasPlaceholderExperiences
      ? parsed.experiences
      : DEFAULT_PORTFOLIO_DATA.experiences;

  return {
    brand: { ...DEFAULT_PORTFOLIO_DATA.brand, ...(parsed.brand || {}) },
    hero: { ...DEFAULT_PORTFOLIO_DATA.hero, ...(parsed.hero || {}) },
    skills: {
      languages: Array.isArray(parsed.skills?.languages)
        ? parsed.skills.languages
        : DEFAULT_PORTFOLIO_DATA.skills.languages,
      tools: Array.isArray(parsed.skills?.tools)
        ? parsed.skills.tools
        : DEFAULT_PORTFOLIO_DATA.skills.tools,
      technicalCapabilities: Array.isArray(parsed.skills?.technicalCapabilities)
        ? parsed.skills.technicalCapabilities
        : DEFAULT_PORTFOLIO_DATA.skills.technicalCapabilities,
      personalCapabilities: Array.isArray(parsed.skills?.personalCapabilities)
        ? parsed.skills.personalCapabilities
        : DEFAULT_PORTFOLIO_DATA.skills.personalCapabilities,
    },
    projects: mergedProjects,
    certificates: mergedCertificates,
    experiences: mergedExperiences,
    organization: {
      badge: parsed.organization?.badge ?? DEFAULT_PORTFOLIO_DATA.organization.badge,
      slides: Array.isArray(parsed.organization?.slides)
        ? parsed.organization.slides
        : DEFAULT_PORTFOLIO_DATA.organization.slides,
    },
    contact: { ...DEFAULT_PORTFOLIO_DATA.contact, ...(parsed.contact || {}) },
  };
}

export function usePortfolioData() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return DEFAULT_PORTFOLIO_DATA;
      return mergeWithDefaults(JSON.parse(saved));
    } catch {
      return DEFAULT_PORTFOLIO_DATA;
    }
  });

  const dataRef = useRef(data);
  dataRef.current = data;

  const [saveError, setSaveError] = useState('');
  const [syncStatus, setSyncStatus] = useState(
    isSupabaseConfigured ? 'loading' : 'local'
  );

  // Cache ke localStorage untuk loading instan
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      setSaveError(
        'Penyimpanan browser penuh (mungkin karena gambar berukuran besar). Gunakan URL/path gambar yang lebih ringan.'
      );
      console.error('Failed to cache portfolio data:', err);
    }
  }, [data]);

  // Ambil data terbaru dari Supabase saat pertama kali dimuat
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let cancelled = false;
    (async () => {
      setSyncStatus('loading');
      const { data: row, error } = await supabase
        .from('portfolio_content')
        .select('data')
        .eq('id', 'main')
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        console.error('Supabase fetch error:', error);
        setSyncStatus('error');
        setSaveError(
          `Gagal memuat data dari Supabase (${error.message}). Menampilkan cache lokal.`
        );
        return;
      }

      if (row?.data) {
        setData(mergeWithDefaults(row.data));
      }
      setSyncStatus('synced');
      setSaveError('');
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const persistToSupabase = useCallback(async (nextData) => {
    if (!isSupabaseConfigured || !supabase) return;

    setSyncStatus('saving');
    const { error } = await supabase.from('portfolio_content').upsert(
      {
        id: 'main',
        data: nextData,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (error) {
      console.error('Supabase save error:', error);
      setSyncStatus('error');
      setSaveError(
        `Gagal menyimpan ke Supabase: ${error.message}. Pastikan Anda sudah login dan menjalankan schema.sql.`
      );
    } else {
      setSyncStatus('synced');
      setSaveError('');
    }
  }, []);

  const updateSection = useCallback(
    (section, updater) => {
      const prev = dataRef.current;
      const nextValue =
        typeof updater === 'function' ? updater(prev[section]) : updater;
      const nextData = { ...prev, [section]: nextValue };
      dataRef.current = nextData;
      setData(nextData);
      persistToSupabase(nextData);
    },
    [persistToSupabase]
  );

  const replaceAllData = useCallback(
    (newData) => {
      const nextData = mergeWithDefaults(newData);
      dataRef.current = nextData;
      setData(nextData);
      persistToSupabase(nextData);
    },
    [persistToSupabase]
  );

  const resetToDefault = useCallback(() => {
    dataRef.current = DEFAULT_PORTFOLIO_DATA;
    setData(DEFAULT_PORTFOLIO_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    persistToSupabase(DEFAULT_PORTFOLIO_DATA);
  }, [persistToSupabase]);

  return {
    data,
    saveError,
    syncStatus,
    isSupabaseConfigured,
    updateSection,
    replaceAllData,
    resetToDefault,
  };
}

export function useAdminAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (isSupabaseConfigured) return false;
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [adminEmail, setAdminEmail] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(Boolean(session));
      setAdminEmail(session?.user?.email || '');
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(Boolean(session));
      setAdminEmail(session?.user?.email || '');
    });

    return () => subscription.unsubscribe();
  }, []);

  const getStoredPin = () => {
    try {
      return localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_ADMIN_PIN;
    } catch {
      return DEFAULT_ADMIN_PIN;
    }
  };

  const login = async ({ pin, email, password }) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    }

    if (pin === getStoredPin()) {
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
      } catch {
        // ignore
      }
      return { ok: true };
    }
    return { ok: false, error: 'PIN salah. Silakan coba lagi.' };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const changeCredential = async (newValue) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newValue });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }

    try {
      localStorage.setItem(PIN_STORAGE_KEY, newValue);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Gagal menyimpan PIN.' };
    }
  };

  const isUsingDefaultPin = () =>
    !isSupabaseConfigured && getStoredPin() === DEFAULT_ADMIN_PIN;

  return {
    isAuthenticated,
    authLoading,
    adminEmail,
    isSupabaseMode: isSupabaseConfigured,
    login,
    logout,
    changeCredential,
    isUsingDefaultPin,
  };
}
