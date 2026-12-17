import { Bell, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCompanyAlerts } from '../../data/alerts';
import { useCompany } from '../../contexts/CompanyContext';
import { useLanguage } from '../../contexts/LanguageContext';
import LanguageMenu from '../shared/LanguageMenu';
import SystemStatus from '../shared/SystemStatus';
import Tooltip from '../shared/Tooltip';

/**
 * Sistem durumu, dil, yenile, bildirimler. Genis ekranda sayfa basliginda,
 * telefon ve tablette sabit ust cubukta durur: sayfa kayinca da elde kalir.
 */
export default function HeaderActions() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { company } = useCompany();
  const unacknowledgedAlerts = getCompanyAlerts(company).filter(a => !a.acknowledged).length;

  return (
    <>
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
    </>
  );
}
