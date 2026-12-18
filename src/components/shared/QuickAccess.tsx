import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Plus,
  Play,
  Download,
  Bell,
  Settings,
  BarChart3,
  X,
  Star,
  Bookmark,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useRole } from '../../contexts/RoleContext';
import { APP_PAGES, LEGACY_PATHS } from '../../data/adminConfig';
import { tModule } from '../../i18n/dataLabels';
import Tooltip from './Tooltip';

interface QuickAction {
  id: string;
  label: string;
  icon: React.ElementType;
  action: () => void;
  permission?: string;
}

interface UserBookmark {
  id: string;
  label: string;
  path: string;
}

const BOOKMARKS_KEY = 'smap-user-bookmarks';
const MAX_BOOKMARKS = 6;

function loadBookmarks(): UserBookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Tasinan sayfalarin yer imleri yeni adrese cevrilir; ayni yere dusenler teke iner
    const seen = new Set<string>();
    return (parsed as UserBookmark[])
      .map((b) => ({ ...b, path: LEGACY_PATHS[b.path] ?? b.path }))
      .filter((b) => !seen.has(b.path) && seen.add(b.path));
  } catch {
    return [];
  }
}

function saveBookmarks(bookmarks: UserBookmark[]) {
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
}

export default function QuickAccess() {
  const [isOpen, setIsOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<UserBookmark[]>(loadBookmarks);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { hasPermission } = useRole();
  const tr = useLanguage();
  const { t } = tr;

  const currentPath = location.pathname;

  // Ad, sayfa yolundan ve secili dilden cozulur. Eskiden document.title kaydediliyordu;
  // o her sayfada ayni oldugu icin tum yer imleri ayni adi tasiyordu.
  const pageName = (bookmark: Pick<UserBookmark, 'path' | 'label'>) => {
    const page = APP_PAGES.find((p) => p.path === bookmark.path);
    if (!page) return bookmark.label;
    // Sekme: "Value Chain DT · Logistics"
    const parent = APP_PAGES.find((p) => p.key === page.parent);
    return parent && page.tab
      ? `${tModule(tr, parent.label)} · ${t(`dt.tab.${page.tab}`)}`
      : tModule(tr, page.label);
  };

  const isCurrentPageBookmarked = bookmarks.some(
    (b) => b.path === currentPath
  );

  const isAtLimit = bookmarks.length >= MAX_BOOKMARKS;

  const addBookmark = useCallback(() => {
    if (isCurrentPageBookmarked || isAtLimit) return;
    const newBookmark: UserBookmark = {
      id: `bk-${Date.now()}`,
      label: APP_PAGES.find((p) => p.path === currentPath)?.label ?? currentPath,
      path: currentPath,
    };
    const updated = [newBookmark, ...bookmarks];
    setBookmarks(updated);
    saveBookmarks(updated);
  }, [bookmarks, currentPath, isCurrentPageBookmarked, isAtLimit]);

  const removeBookmark = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const updated = bookmarks.filter((b) => b.id !== id);
      setBookmarks(updated);
      saveBookmarks(updated);
    },
    [bookmarks]
  );

  const actions: QuickAction[] = [
    {
      id: 'new-scenario',
      label: t('quick.newScenario'),
      icon: Plus,
      action: () => navigate('/digital-twin/value-chain/simulation'),
      permission: 'canRunSimulations',
    },
    {
      id: 'run-simulation',
      label: t('quick.runSimulation'),
      icon: Play,
      action: () => navigate('/digital-twin/manufacturing/simulation'),
      permission: 'canRunSimulations',
    },
    {
      id: 'export-report',
      label: t('export.title'),
      icon: Download,
      action: () => {
        setIsOpen(false);
      },
      permission: 'canExportReports',
    },
    {
      id: 'view-alerts',
      label: t('quick.viewAlerts'),
      icon: Bell,
      action: () => navigate('/alerts'),
    },
    {
      id: 'view-analytics',
      label: t('quick.analytics'),
      icon: BarChart3,
      action: () => navigate('/'),
    },
    {
      id: 'mo-dss',
      label: 'MO-DSS',
      icon: Settings,
      action: () => navigate('/decision-support/mo-dss'),
      permission: 'canAccessMODSS',
    },
  ];

  const visibleActions = actions.filter(
    (action) =>
      !action.permission ||
      hasPermission(action.permission as keyof typeof hasPermission)
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div ref={menuRef} className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30">
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-64 bg-white rounded-xl shadow-lg border border-surface-200 py-2 animate-fade-in max-h-[70vh] supports-[height:100dvh]:max-h-[70dvh] overflow-y-auto overscroll-contain">
          {bookmarks.length > 0 && (
            <>
              <div className="px-4 py-1.5 text-xs font-semibold text-surface-400 uppercase tracking-wide">
                {t('quick.bookmarks')}
              </div>
              {bookmarks.map((bookmark) => (
                <div
                  key={bookmark.id}
                  className="group flex items-center gap-3 px-4 py-2.5 text-sm text-surface-700 hover:bg-surface-50 transition-colors cursor-pointer"
                  onClick={() => {
                    navigate(bookmark.path);
                    setIsOpen(false);
                  }}
                >
                  <Star className="w-4 h-4 text-primary-500 shrink-0" />
                  <span className="flex-1 min-w-0 break-words">{pageName(bookmark)}</span>
                  <button
                    onClick={(e) => removeBookmark(bookmark.id, e)}
                    className="btn-inline opacity-0 group-hover:opacity-100 focus:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity p-0.5 rounded hover:bg-surface-200"
                    aria-label={t('quick.removeBookmark', { name: pageName(bookmark) })}
                  >
                    <X className="w-3.5 h-3.5 text-surface-400" />
                  </button>
                </div>
              ))}
              <div className="my-1 border-t border-surface-200" />
            </>
          )}

          {!isCurrentPageBookmarked && !isAtLimit && (
            <button
              onClick={() => {
                addBookmark();
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-primary-600 hover:bg-surface-50 transition-colors font-medium"
            >
              <Bookmark className="w-4 h-4 text-primary-500" />
              {t('quick.addBookmark')}
            </button>
          )}

          {isAtLimit && !isCurrentPageBookmarked && (
            <div className="px-4 py-2 text-xs text-surface-400">
              {t('quick.limit', { max: MAX_BOOKMARKS })}
            </div>
          )}

          {isCurrentPageBookmarked && (
            <div className="px-4 py-2 text-xs text-surface-400 flex items-center gap-2">
              <Star className="w-3.5 h-3.5 text-primary-400" />
              {t('quick.isBookmarked')}
            </div>
          )}

          {(bookmarks.length > 0 || !isCurrentPageBookmarked || isAtLimit) && (
            <div className="my-1 border-t border-surface-200" />
          )}

          {visibleActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => {
                  action.action();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-surface-700 hover:bg-surface-50 transition-colors"
              >
                <Icon className="w-4 h-4 text-surface-500" />
                {action.label}
              </button>
            );
          })}
        </div>
      )}

      <Tooltip
        content={t(isOpen ? 'nav.closeMenu' : 'quick.open')}
        position="left"
      >
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 ${
            isOpen
              ? 'bg-ink-700 text-white rotate-45'
              : 'bg-primary-500 text-white hover:bg-primary-600'
          }`}
          aria-expanded={isOpen}
          aria-label={t('quick.open')}
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Plus className="w-6 h-6" />
          )}
        </button>
      </Tooltip>
    </div>
  );
}
