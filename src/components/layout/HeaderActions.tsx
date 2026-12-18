import { useCallback, useEffect, useId, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Bell, ClipboardList, RefreshCw, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCompanyAlerts } from '../../data/alerts';
import { useCompany } from '../../contexts/CompanyContext';
import { useLanguage } from '../../contexts/LanguageContext';
import LanguageMenu from '../shared/LanguageMenu';
import SystemStatus from '../shared/SystemStatus';
import Tooltip from '../shared/Tooltip';
import UxSurvey from '../shared/UxSurvey';

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Anket penceresi. document.body'ye cizilir: telefondaki sabit ust cubuk kendi
 * yigin baglamini kurar, pencere onun icinde kalsa sayfanin altinda kalirdi.
 */
function SurveyDialog({ opener, onClose }: { opener: RefObject<HTMLButtonElement>; onClose: () => void }) {
  const { t } = useLanguage();
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    const openerButton = opener.current;
    const { overflow, paddingRight } = document.body.style;
    // Kaydirma cubugu kalkinca sayfa genislemesin: arkadaki grafikler yeniden cizilirdi
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    dialog?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialog) return;
      // Odak pencerenin icinde doner
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (!dialog.contains(current)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && (current === first || current === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      openerButton?.focus({ preventScroll: true });
    };
  }, [opener, onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink-900/50 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative max-w-2xl w-full max-h-[90vh] supports-[height:100dvh]:max-h-[90dvh] flex flex-col bg-white rounded-xl shadow-2xl overflow-hidden focus:outline-0"
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 pt-4 sm:pt-5 pb-3 sm:pb-4 border-b border-surface-200 flex-shrink-0">
          <h3 id={titleId} className="min-w-0 text-lg font-semibold text-surface-900">{t('survey.title')}</h3>
          {/* Sola acilir: pencere tasani kirptigi icin alttaki ipucu sag kenarda kesilirdi */}
          <Tooltip content={t('common.close')} position="left">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-surface-500 hover:text-surface-700 hover:bg-surface-100 rounded-lg transition-colors"
              aria-label={t('common.close')}
            >
              <X className="w-5 h-5" />
            </button>
          </Tooltip>
        </div>
        <div className="overflow-y-auto overscroll-contain flex-1 p-4 sm:p-6">
          <UxSurvey />
        </div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Sistem durumu, dil, anket, yenile, bildirimler. Genis ekranda sayfa basliginda,
 * telefon ve tablette sabit ust cubukta durur: sayfa kayinca da elde kalir.
 */
export default function HeaderActions() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { company } = useCompany();
  const unacknowledgedAlerts = getCompanyAlerts(company).filter(a => !a.acknowledged).length;
  // Bu bilesen iki yerde durur (baslik ve telefon cubugu); acik/kapali durumu kopyaya ozeldir
  const [showSurvey, setShowSurvey] = useState(false);
  const surveyButtonRef = useRef<HTMLButtonElement>(null);
  const closeSurvey = useCallback(() => setShowSurvey(false), []);

  return (
    <>
      <SystemStatus health="online" />

      <LanguageMenu />

      <Tooltip content={t('survey.open')} position="bottom">
        <button
          ref={surveyButtonRef}
          type="button"
          onClick={() => setShowSurvey(true)}
          className="p-2 text-surface-500 hover:text-surface-700 hover:bg-surface-100 rounded-lg transition-colors"
          aria-label={t('survey.open')}
          aria-haspopup="dialog"
        >
          <ClipboardList className="w-5 h-5" />
        </button>
      </Tooltip>

      {/* En dar telefonda (360px alti) bes dugme use case etiketini cubuktan dusuruyor:
          yenile dugmesi orada gizlenir, etiket ve anket dugmesi kalir. */}
      <Tooltip className="hidden min-[360px]:inline-flex" content={t('header.refresh')} position="bottom">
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

      {showSurvey && <SurveyDialog opener={surveyButtonRef} onClose={closeSurvey} />}
    </>
  );
}
