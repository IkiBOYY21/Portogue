import { useState, useEffect, useCallback } from 'react';
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolioData';

const STORAGE_KEY = 'portogue_portfolio_data_v1';
const PIN_STORAGE_KEY = 'portogue_admin_pin_v1';
const AUTH_SESSION_KEY = 'portogue_admin_auth_v1';
const DEFAULT_ADMIN_PIN = 'admin123';

function mergeWithDefaults(parsed) {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_PORTFOLIO_DATA;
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
    projects: Array.isArray(parsed.projects)
      ? parsed.projects
      : DEFAULT_PORTFOLIO_DATA.projects,
    certificates: Array.isArray(parsed.certificates)
      ? parsed.certificates
      : DEFAULT_PORTFOLIO_DATA.certificates,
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

  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSaveError('');
    } catch (err) {
      setSaveError(
        'Penyimpanan browser penuh (mungkin karena gambar berukuran besar). Gunakan URL/path gambar yang lebih ringan.'
      );
      console.error('Failed to save portfolio data:', err);
    }
  }, [data]);

  const updateSection = useCallback((section, updater) => {
    setData((prev) => {
      const nextValue =
        typeof updater === 'function' ? updater(prev[section]) : updater;
      return { ...prev, [section]: nextValue };
    });
  }, []);

  const replaceAllData = useCallback((newData) => {
    setData(mergeWithDefaults(newData));
  }, []);

  const resetToDefault = useCallback(() => {
    setData(DEFAULT_PORTFOLIO_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
    data,
    saveError,
    updateSection,
    replaceAllData,
    resetToDefault,
  };
}

export function useAdminAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const getStoredPin = () => {
    try {
      return localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_ADMIN_PIN;
    } catch {
      return DEFAULT_ADMIN_PIN;
    }
  };

  const login = (pinInput) => {
    if (pinInput === getStoredPin()) {
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
      } catch {
        // ignore
      }
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const changePin = (newPin) => {
    try {
      localStorage.setItem(PIN_STORAGE_KEY, newPin);
      return true;
    } catch {
      return false;
    }
  };

  const isUsingDefaultPin = () => getStoredPin() === DEFAULT_ADMIN_PIN;

  return {
    isAuthenticated,
    login,
    logout,
    changePin,
    isUsingDefaultPin,
  };
}
