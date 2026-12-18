import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Sun, Moon, Monitor, type LucideIcon } from 'lucide-react';
import ToggleSwitch from '../components/shared/ToggleSwitch';
import { useLanguage } from './LanguageContext';
import {
  ACCESSIBILITY_STORAGE_KEY,
  type ThemePreference,
  applyThemeClass,
  isDarkActive,
  isThemePreference,
  systemPrefersDark,
  watchSystemTheme,
} from '../theme/theme';

interface AccessibilitySettings {
  liteMode: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  fontSize: 'normal' | 'large' | 'xlarge';
  colorBlindMode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';
  theme: ThemePreference;
}

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  /** Koyu tema su an uygulaniyor mu (High Contrast acikken hep false). */
  isDark: boolean;
  toggleLiteMode: () => void;
  toggleHighContrast: () => void;
  toggleReducedMotion: () => void;
  setFontSize: (size: AccessibilitySettings['fontSize']) => void;
  setColorBlindMode: (mode: AccessibilitySettings['colorBlindMode']) => void;
  setTheme: (theme: ThemePreference) => void;
  resetSettings: () => void;
}

const defaultSettings: AccessibilitySettings = {
  liteMode: false,
  highContrast: false,
  reducedMotion: false,
  fontSize: 'normal',
  colorBlindMode: 'none',
  theme: 'light',
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    const saved = localStorage.getItem(ACCESSIBILITY_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = { ...defaultSettings, ...JSON.parse(saved) };
        // Bozuk ya da eski bir kayit temayi gecersiz birakmasin
        if (!isThemePreference(parsed.theme)) parsed.theme = defaultSettings.theme;
        return parsed;
      } catch {
        return defaultSettings;
      }
    }
    return defaultSettings;
  });

  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  // "Sistem" seciliyken cihazin acik/koyu ayari degisirse tema da degisir
  useEffect(() => {
    if (settings.theme !== 'system') return;
    setSystemDark(systemPrefersDark());
    return watchSystemTheme(setSystemDark);
  }, [settings.theme]);

  const isDark = isDarkActive(settings.theme, settings.highContrast, systemDark);

  useEffect(() => {
    applyThemeClass(isDark);
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(settings));

    const html = document.documentElement;

    if (settings.liteMode) {
      html.classList.add('lite-mode');
    } else {
      html.classList.remove('lite-mode');
    }

    if (settings.highContrast) {
      html.classList.add('high-contrast');
    } else {
      html.classList.remove('high-contrast');
    }

    if (settings.reducedMotion) {
      html.classList.add('reduce-motion');
    } else {
      html.classList.remove('reduce-motion');
    }

    html.setAttribute('data-font-size', settings.fontSize);

    html.classList.remove('cb-deuteranopia', 'cb-protanopia', 'cb-tritanopia');
    if (settings.colorBlindMode !== 'none') {
      html.classList.add(`cb-${settings.colorBlindMode}`);
    }
  }, [settings]);

  const toggleLiteMode = () => {
    setSettings(prev => ({ ...prev, liteMode: !prev.liteMode }));
  };

  const toggleHighContrast = () => {
    setSettings(prev => ({ ...prev, highContrast: !prev.highContrast }));
  };

  const toggleReducedMotion = () => {
    setSettings(prev => ({ ...prev, reducedMotion: !prev.reducedMotion }));
  };

  const setFontSize = (fontSize: AccessibilitySettings['fontSize']) => {
    setSettings(prev => ({ ...prev, fontSize }));
  };

  const setColorBlindMode = (colorBlindMode: AccessibilitySettings['colorBlindMode']) => {
    setSettings(prev => ({ ...prev, colorBlindMode }));
  };

  const setTheme = (theme: ThemePreference) => {
    setSettings(prev => ({ ...prev, theme }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        settings,
        isDark,
        toggleLiteMode,
        toggleHighContrast,
        toggleReducedMotion,
        setFontSize,
        setColorBlindMode,
        setTheme,
        resetSettings,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
}

const colorBlindOptions: { value: AccessibilitySettings['colorBlindMode']; swatches: string[] }[] = [
  { value: 'none', swatches: ['#ef4444', '#10b981', '#3b82f6', '#f59e0b'] },
  { value: 'deuteranopia', swatches: ['#ee7700', '#0077bb', '#3b82f6', '#f59e0b'] },
  { value: 'protanopia', swatches: ['#ddaa33', '#0077bb', '#33bbee', '#aa3377'] },
  { value: 'tritanopia', swatches: ['#cc3311', '#009988', '#ee3377', '#332288'] },
];

const fontSizeOptions = [
  { value: 'normal', label: 'A' },
  { value: 'large', label: 'A+' },
  { value: 'xlarge', label: 'A++' },
] as const;

const themeOptions: { value: ThemePreference; icon: LucideIcon }[] = [
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
  { value: 'system', icon: Monitor },
];

export function AccessibilityPanelContent() {
  const { settings, toggleLiteMode, toggleHighContrast, toggleReducedMotion, setFontSize, setColorBlindMode, setTheme, resetSettings } = useAccessibility();
  const { t } = useLanguage();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-medium text-surface-900">{t('a11y.lite')}</p>
          <p className="text-sm text-surface-500">{t('a11y.lite.desc')}</p>
        </div>
        <ToggleSwitch checked={settings.liteMode} onChange={toggleLiteMode} label={t('a11y.lite')} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-medium text-surface-900">{t('a11y.highContrast')}</p>
          <p className="text-sm text-surface-500">{t('a11y.highContrast.desc')}</p>
        </div>
        <ToggleSwitch checked={settings.highContrast} onChange={toggleHighContrast} label={t('a11y.highContrast')} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-medium text-surface-900">{t('a11y.reduceMotion')}</p>
          <p className="text-sm text-surface-500">{t('a11y.reduceMotion.desc')}</p>
        </div>
        <ToggleSwitch checked={settings.reducedMotion} onChange={toggleReducedMotion} label={t('a11y.reduceMotion')} />
      </div>

      <div>
        <p className="font-medium text-surface-900 mb-2">{t('a11y.fontSize')}</p>
        <div className="flex gap-2" role="group" aria-label={t('a11y.fontSize')}>
          {fontSizeOptions.map(({ value: size, label }) => (
            <button
              key={size}
              onClick={() => setFontSize(size)}
              aria-pressed={settings.fontSize === size}
              aria-label={t(`a11y.fontSize.${size}`)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                settings.fontSize === size
                  ? 'bg-primary-500 text-white'
                  : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="font-medium text-surface-900 mb-1">{t('a11y.colorBlind')}</p>
        <p className="text-sm text-surface-500 mb-3">{t('a11y.colorBlind.desc')}</p>
        <div className="grid grid-cols-2 gap-2">
          {colorBlindOptions.map(opt => (
            <button
              key={opt.value}
              onClick={() => setColorBlindMode(opt.value)}
              aria-pressed={settings.colorBlindMode === opt.value}
              className={`text-left p-3 rounded-lg border-2 transition-colors ${
                settings.colorBlindMode === opt.value
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-surface-200 hover:border-surface-300 hover:bg-surface-50'
              }`}
            >
              <div className="flex gap-1 mb-2">
                {opt.swatches.map((color, i) => (
                  <span
                    key={i}
                    className="w-5 h-5 rounded-sm inline-block"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <p className={`text-sm font-medium ${settings.colorBlindMode === opt.value ? 'text-primary-700' : 'text-surface-900'}`}>
                {t(`a11y.cb.${opt.value}`)}
              </p>
              <p className="text-xs text-surface-500 mt-0.5">{t(`a11y.cb.${opt.value}.desc`)}</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="font-medium text-surface-900 mb-1">{t('a11y.theme')}</p>
        <p className="text-sm text-surface-500 mb-3">{t('a11y.theme.desc')}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('a11y.theme')}>
          {themeOptions.map(({ value, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setTheme(value)}
              aria-pressed={settings.theme === value}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm rounded-lg border-2 transition-colors ${
                settings.theme === value
                  ? 'border-primary-500 bg-primary-50 text-primary-700 font-medium'
                  : 'border-surface-200 text-surface-600 hover:border-surface-300 hover:bg-surface-50'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {t(`a11y.theme.${value}`)}
            </button>
          ))}
        </div>
        {settings.highContrast && settings.theme !== 'light' && (
          <p className="text-xs text-surface-500 mt-2">
            {t('a11y.theme.paused')}
          </p>
        )}
      </div>

      <button
        onClick={resetSettings}
        className="w-full px-4 py-2 text-sm text-surface-600 hover:bg-surface-100 rounded-lg border border-surface-200 transition-colors"
      >
        {t('a11y.reset')}
      </button>
    </div>
  );
}

export function AccessibilityPanel() {
  const { t } = useLanguage();
  return (
    <div className="bg-white rounded-xl shadow-card p-6">
      <h3 className="text-lg font-semibold text-surface-900 mb-5">{t('a11y.title')}</h3>
      <AccessibilityPanelContent />
    </div>
  );
}
