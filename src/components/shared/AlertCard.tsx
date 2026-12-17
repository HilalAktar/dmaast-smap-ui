import { AlertTriangle, AlertCircle, Info, Clock, Check } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatTimeAgo, tAlertMessage, tAlertTitle, tModule } from '../../i18n/dataLabels';
import Tooltip from './Tooltip';
import type { Alert, AlertSeverity } from '../../types';

interface AlertCardProps {
  alert: Alert;
  onAcknowledge?: (id: string) => void;
  compact?: boolean;
}

const severityConfig: Record<AlertSeverity, { icon: React.ElementType; bg: string; border: string; text: string }> = {
  critical: { icon: AlertTriangle, bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700' },
  warning: { icon: AlertCircle, bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700' },
  info: { icon: Info, bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
};

export default function AlertCard({ alert, onAcknowledge, compact = false }: AlertCardProps) {
  const tr = useLanguage();
  const { t } = tr;
  const title = tAlertTitle(tr, alert);
  const message = tAlertMessage(tr, alert);
  const source = tModule(tr, alert.source);
  const config = severityConfig[alert.severity];
  const Icon = config.icon;

  return (
    <div
      className={`rounded-lg border ${config.bg} ${config.border} ${alert.acknowledged ? 'opacity-60' : ''} overflow-hidden`}
    >
      <div className={`${compact ? 'p-3' : 'p-4'} h-full flex flex-col`}>
        <div className="flex items-start gap-3 flex-1 min-h-0">
          <div className={`p-1.5 rounded-full ${config.bg} flex-shrink-0`}>
            <Icon className={`w-4 h-4 ${config.text}`} />
          </div>

          <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-0.5 flex-shrink-0">
              <h4
                className={`min-w-0 flex-1 basis-32 font-medium text-sm ${config.text}`}
                title={title}
              >
                {title}
              </h4>
              <span className="text-xs text-surface-500 whitespace-nowrap flex items-center gap-1 flex-shrink-0">
                <Clock className="w-3 h-3" />
                {formatTimeAgo(tr, alert.timestamp)}
              </span>
            </div>

            <p
              className="text-sm text-surface-600 mt-1 line-clamp-2"
              title={message}
            >
              {message}
            </p>

            <div className="flex items-center justify-between mt-auto pt-2 flex-shrink-0">
              <span className="text-xs text-surface-500 max-w-[150px] break-words lite-hide" title={source}>
                {t('common.sourceOf', { source })}
              </span>
              {!alert.acknowledged && onAcknowledge && (
                <Tooltip content={t('alerts.acknowledgeOne')}>
                  <button
                    onClick={() => onAcknowledge(alert.id)}
                    className="btn-inline flex items-center gap-1 text-xs text-surface-600 hover:text-surface-900 transition-colors flex-shrink-0 ml-2"
                  >
                    <Check className="w-3 h-3" />
                    {t('alerts.acknowledge')}
                  </button>
                </Tooltip>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
