import { Bell, Search, RefreshCw, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCompanyAlerts } from '../../data/alerts';
import {
  useCompany,
  useActiveCompany,
  COMPANIES,
  ALL_COMPANIES,
} from '../../contexts/CompanyContext';
import { useAuth, isGlobalAdmin } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import LanguageMenu from '../shared/LanguageMenu';
import SystemStatus from '../shared/SystemStatus';
import Tooltip from '../shared/Tooltip';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { company } = useCompany();
  const { activeCompany, setActiveCompany, canSwitchCompany } = useActiveCompany();
  const { currentUser } = useAuth();
  const unacknowledgedAlerts = getCompanyAlerts(company).filter(a => !a.acknowledged).length;

  // Panele gecis dugmesi de firma secici de YALNIZCA `scope: 'global'` hesaba
  // gorunur — normal admin uygulama tarafina zaten hic dusmez.
  const isSuper = isGlobalAdmin(currentUser);

  return (
    <header className="bg-white border-b border-surface-200 px-4 lg:px-6 py-4">
      {/* Telefonda baslik kendi satirinda: dugmelerin yaninda harf ortasindan bolunuyordu */}
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 w-full sm:w-auto">
          <h1 className="text-lg lg:text-xl font-semibold text-surface-900 break-words">{title}</h1>
          {subtitle && <p className="text-sm text-surface-500 mt-0.5 break-words hidden sm:block">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2 lg:gap-4">
          {/* Aktif use case secici — iki firma ustu yonetici icin (WO-003 I2) */}
          {canSwitchCompany && (
            <div
              className="flex items-center rounded-lg border border-surface-200 p-0.5"
              role="group"
              aria-label={t('app.activeUseCase')}
            >
              {ALL_COMPANIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setActiveCompany(c)}
                  aria-pressed={activeCompany === c}
                  className={`rounded-md px-2.5 py-1.5 text-sm font-semibold transition-colors ${
                    activeCompany === c
                      ? COMPANIES[c].accent
                      : 'text-surface-500 hover:bg-surface-50'
                  }`}
                >
                  {COMPANIES[c].label}
                </button>
              ))}
            </div>
          )}

          {/* Uygulamadan panele gecis — panelde de geri donus dugmesi var */}
          {isSuper && (
            <Tooltip content={t('header.adminPanel')} position="bottom">
              <button
                onClick={() => navigate('/admin')}
                className="flex items-center gap-1.5 rounded-lg border border-surface-200 px-3 py-2 text-sm text-surface-700 transition-colors hover:bg-surface-50"
                aria-label={t('header.adminPanel')}
              >
                <ShieldCheck className="h-4 w-4 text-surface-500" />
                <span className="hidden sm:inline">{t('header.admin')}</span>
              </button>
            </Tooltip>
          )}

          <div className="relative hidden md:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
            <input
              type="text"
              placeholder={t('header.search')}
              className="pl-9 pr-4 py-2 text-sm border border-surface-200 rounded-lg w-48 lg:w-64 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              aria-label={t('header.search')}
            />
          </div>

          <SystemStatus health="online" />

          <LanguageMenu />

          <Tooltip content={t('header.refresh')} position="bottom">
            <button
              className="p-2 text-surface-500 hover:text-surface-700 hover:bg-surface-100 rounded-lg transition-colors"
              aria-label={t('header.refresh')}
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </Tooltip>

          <Tooltip content={t('header.notifications')} position="bottom">
            <button
              onClick={() => navigate('/alerts')}
              className="p-2 text-surface-500 hover:text-surface-700 hover:bg-surface-100 rounded-lg transition-colors relative"
              aria-label={t('header.notifications')}
            >
              <Bell className="w-5 h-5" />
              {unacknowledgedAlerts > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-alert-critical text-white text-xs rounded-full flex items-center justify-center">
                  {unacknowledgedAlerts}
                </span>
              )}
            </button>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
