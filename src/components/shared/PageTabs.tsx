import { NavLink } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import type { PageTab } from '../../hooks/usePageTabs';

/**
 * Sayfa ici sekmeler. Her sekmenin kendi adresi vardir: yer imi, geri tusu ve
 * disaridan verilen baglanti dogru sekmeyi acar. Tek sekme kaldiysa cizilmez.
 * Secili sekme yalniz renkle degil alt cizgi ve kalin yaziyla da ayrilir (HCD-131).
 */
export default function PageTabs({ tabs }: { tabs: PageTab[] }) {
  const { t } = useLanguage();
  if (tabs.length < 2) return null;

  return (
    <nav
      aria-label={t('dt.tab.label')}
      className="bg-white border-b border-surface-200 px-2 lg:px-4 overflow-x-auto"
    >
      <div className="flex gap-1">
        {tabs.map((tab) => (
          <NavLink
            key={tab.id}
            to={tab.to}
            end
            className={({ isActive }) =>
              `flex-shrink-0 px-3 lg:px-4 py-3 text-sm border-b-2 whitespace-nowrap transition-colors ${
                isActive
                  ? 'border-primary-500 text-primary-600 font-semibold'
                  : 'border-transparent text-surface-600 font-medium hover:text-surface-900'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
