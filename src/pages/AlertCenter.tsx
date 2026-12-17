import { useState, useMemo } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
  Clock,
  Filter,
  Search,
  Bell,
  BellOff,
  Check,
  Calendar,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import Header from '../components/layout/Header';
import HelpPopover from '../components/shared/HelpPopover';
import CardGrid from '../components/shared/CardGrid';
import Tooltip from '../components/shared/Tooltip';
import { getCompanyAlerts } from '../data/alerts';
import { useCompany } from '../contexts/CompanyContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import { formatTimeAgo, tAlertMessage, tAlertTitle, tModule } from '../i18n/dataLabels';
import type { MessageKey } from '../i18n/translate';
import type { AlertSeverity } from '../types';

/*
 * Uydurma alarmlar 2026-08-31'de kaldirildi (Isil karari). Tek kaynak:
 * data/alerts.ts — dordu de ham veriden olculmustur, her birinin
 * dataSource alaninda tablo/kolon ve olculen buyukluk yazilidir.
 */

const severityConfig: Record<AlertSeverity, { icon: React.ElementType; bg: string; border: string; text: string; labelKey: MessageKey }> = {
  critical: { icon: AlertTriangle, bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', labelKey: 'alerts.filter.critical' },
  warning: { icon: AlertCircle, bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', labelKey: 'alerts.filter.warning' },
  info: { icon: Info, bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', labelKey: 'alerts.filter.info' },
};

export default function AlertCenter() {
  const tr = useLanguage();
  const { t, locale } = tr;
  const { showToast } = useToast();
  const { company, config: companyConfig } = useCompany();
  // Alarmlar da kartlar gibi kapsamli: kullanici yalnizca kendi use case'ini gorur
  const companyAlerts = useMemo(() => getCompanyAlerts(company), [company]);
  const [alerts, setAlerts] = useState(companyAlerts);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<AlertSeverity | 'all'>('all');
  const [selectedSource, setSelectedSource] = useState<string>('all');
  const [showAcknowledged, setShowAcknowledged] = useState(true);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const sources = [...new Set(companyAlerts.map(a => a.source))];

  const filteredAlerts = alerts.filter(alert => {
    // Arama ekranda gorunen (cevrilmis) metinde yapilir
    const query = searchQuery.toLocaleLowerCase(locale);
    const matchesSearch = tAlertTitle(tr, alert).toLocaleLowerCase(locale).includes(query) ||
                         tAlertMessage(tr, alert).toLocaleLowerCase(locale).includes(query);
    const matchesSeverity = selectedSeverity === 'all' || alert.severity === selectedSeverity;
    const matchesSource = selectedSource === 'all' || alert.source === selectedSource;
    const matchesAcknowledged = showAcknowledged || !alert.acknowledged;
    const matchesDateFrom = !dateFrom || alert.timestamp >= new Date(dateFrom);
    const matchesDateTo = !dateTo || alert.timestamp <= new Date(dateTo + 'T23:59:59');
    return matchesSearch && matchesSeverity && matchesSource && matchesAcknowledged && matchesDateFrom && matchesDateTo;
  });

  const handleAcknowledge = (id: string) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === id ? { ...alert, acknowledged: true } : alert
      )
    );
    showToast('success', t('alerts.acknowledged'), t('alerts.ackToast'));
  };

  const handleAcknowledgeAll = () => {
    setAlerts(prev => prev.map(alert => ({ ...alert, acknowledged: true })));
    showToast('success', t('alerts.ackAllToast'), t('alerts.ackAllToastBody'));
  };

  const criticalCount = alerts.filter(a => a.severity === 'critical' && !a.acknowledged).length;
  const warningCount = alerts.filter(a => a.severity === 'warning' && !a.acknowledged).length;
  const infoCount = alerts.filter(a => a.severity === 'info' && !a.acknowledged).length;
  const totalUnacknowledged = criticalCount + warningCount + infoCount;

  return (
    <div className="min-h-screen">
      <Header
        title={t('alerts.title')}
        subtitle={t('alerts.subtitle')}
      />

      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
        {/* Ornek-alarm serdi — AdminPanel'deki demo serdiyle ayni dil. Isıl karari 2026-08-31 */}
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1 min-w-0">
            <span className="font-semibold">{t('alerts.sampleTitle')}</span>{' '}
            {t('alerts.sampleBody', { company: companyConfig.label })}
          </span>
          <HelpPopover
            text={t('alerts.help')}
            linkTo="/help"
            linkLabel={t('alerts.helpLink')}
            position="bottom-left"
          />
        </div>

        <CardGrid columns={4} variant="compact">
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 lg:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 lg:gap-3">
                <AlertTriangle className="w-5 h-5 lg:w-6 lg:h-6 text-red-500" />
                <span className="font-medium text-red-700 text-sm lg:text-base">{t('alerts.filter.critical')}</span>
              </div>
              <span className="text-xl lg:text-2xl font-bold text-red-700">{criticalCount}</span>
            </div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 lg:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 lg:gap-3">
                <AlertCircle className="w-5 h-5 lg:w-6 lg:h-6 text-amber-500" />
                <span className="font-medium text-amber-700 text-sm lg:text-base">{t('alerts.filter.warning')}</span>
              </div>
              <span className="text-xl lg:text-2xl font-bold text-amber-700">{warningCount}</span>
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 lg:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 lg:gap-3">
                <Info className="w-5 h-5 lg:w-6 lg:h-6 text-blue-500" />
                <span className="font-medium text-blue-700 text-sm lg:text-base">{t('alerts.filter.info')}</span>
              </div>
              <span className="text-xl lg:text-2xl font-bold text-blue-700">{infoCount}</span>
            </div>
          </div>
          <div className="bg-surface-50 border border-surface-200 rounded-xl p-3 lg:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 lg:gap-3">
                <Bell className="w-5 h-5 lg:w-6 lg:h-6 text-surface-500" />
                <span className="font-medium text-surface-700 text-sm lg:text-base">{t('alerts.unread')}</span>
              </div>
              <span className="text-xl lg:text-2xl font-bold text-surface-700">{totalUnacknowledged}</span>
            </div>
          </div>
        </CardGrid>

        <div className="bg-white rounded-xl shadow-card">
          <div className="p-3 lg:p-4 border-b border-surface-200">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="relative w-full sm:w-auto sm:flex-1 sm:basis-56 xl:max-w-xs">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                <input
                  type="text"
                  placeholder={t('header.search')}
                  aria-label={t('header.search')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 text-sm border border-surface-200 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="w-full sm:w-auto flex items-center gap-2 flex-wrap">
                <Filter className="w-4 h-4 text-surface-400 hidden sm:block" />
                <select
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value as AlertSeverity | 'all')}
                  className="flex-1 sm:flex-none min-w-0 text-sm border border-surface-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  aria-label={t('alerts.filterSeverity')}
                >
                  <option value="all">{t('alerts.filter.all')}</option>
                  <option value="critical">{t('alerts.filter.critical')}</option>
                  <option value="warning">{t('alerts.filter.warning')}</option>
                  <option value="info">{t('alerts.filter.info')}</option>
                </select>

                <select
                  value={selectedSource}
                  onChange={(e) => setSelectedSource(e.target.value)}
                  className="flex-1 sm:flex-none min-w-0 text-sm border border-surface-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  aria-label={t('alerts.filterSource')}
                >
                  <option value="all">{t('alerts.allSources')}</option>
                  {sources.map(source => (
                    <option key={source} value={source}>{tModule(tr, source)}</option>
                  ))}
                </select>

                <div className="w-full sm:w-auto flex flex-wrap items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-surface-400 hidden sm:block" />
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="flex-1 sm:flex-none min-w-[8.25rem] text-sm border border-surface-200 rounded-lg px-2 sm:px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-surface-700"
                    aria-label={t('alerts.filterFrom')}
                  />
                  <span className="text-xs text-surface-400">{t('alerts.dateSeparator')}</span>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="flex-1 sm:flex-none min-w-[8.25rem] text-sm border border-surface-200 rounded-lg px-2 sm:px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-surface-700"
                    aria-label={t('alerts.filterTo')}
                  />
                </div>

                <Tooltip className="flex-1 sm:flex-none" content={t(showAcknowledged ? 'alerts.showAllTip' : 'alerts.unreadOnlyTip')}>
                  <button
                    onClick={() => setShowAcknowledged(!showAcknowledged)}
                    className={`w-full flex items-center justify-center gap-2 px-3 py-2 text-sm rounded-lg border transition-colors whitespace-nowrap ${
                      showAcknowledged
                        ? 'border-surface-200 text-surface-600'
                        : 'border-primary-200 bg-primary-50 text-primary-600'
                    }`}
                  >
                    {showAcknowledged ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                    <span>{t(showAcknowledged ? 'alerts.showAll' : 'alerts.unreadOnly')}</span>
                  </button>
                </Tooltip>

                <Tooltip className="flex-1 sm:flex-none" content={t('alerts.clearTip')}>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSeverity('all');
                      setSelectedSource('all');
                      setDateFrom('');
                      setDateTo('');
                      setShowAcknowledged(true);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-sm text-amber-600 hover:bg-amber-50 rounded-lg border border-amber-200 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t('alerts.clear')}</span>
                  </button>
                </Tooltip>
              </div>

              <Tooltip className="w-full sm:w-auto sm:ml-auto" content={t('alerts.acknowledgeAll')}>
                <button
                  onClick={handleAcknowledgeAll}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-primary-600 border border-primary-200 sm:border-transparent hover:bg-primary-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{t('alerts.acknowledgeAll')}</span>
                </button>
              </Tooltip>
            </div>
          </div>

          <div className="divide-y divide-surface-100">
            {filteredAlerts.length === 0 ? (
              <div className="p-8 lg:p-12 text-center">
                <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-8 h-8 text-surface-400" />
                </div>
                <h3 className="text-lg font-medium text-surface-900">{t('common.noData')}</h3>
                <p className="text-sm text-surface-500 mt-1">
                  {t('alerts.emptyHint')}
                </p>
              </div>
            ) : (
              filteredAlerts.map((alert) => {
                const config = severityConfig[alert.severity];
                const Icon = config.icon;

                return (
                  <div
                    key={alert.id}
                    className={`p-3 lg:p-4 flex items-start gap-3 lg:gap-4 hover:bg-surface-50 transition-colors ${
                      alert.acknowledged ? 'opacity-60' : ''
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${config.bg} flex-shrink-0`}>
                      <Icon className={`w-4 h-4 lg:w-5 lg:h-5 ${config.text}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-medium text-surface-900 text-sm lg:text-base">{tAlertTitle(tr, alert)}</h4>
                            <span className={`badge ${
                              alert.severity === 'critical' ? 'badge-critical' :
                              alert.severity === 'warning' ? 'badge-warning' : 'badge-info'
                            }`}>
                              {t(config.labelKey)}
                            </span>
                            {/* Serit ekrandan cikinca da isaret kaybolmasin */}
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                              {t('alerts.sampleBadge')}
                            </span>
                          </div>
                          <p className="text-sm text-surface-600 mt-1">{tAlertMessage(tr, alert)}</p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-surface-500">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatTimeAgo(tr, alert.timestamp)}
                            </span>
                            <span>{t('common.sourceOf', { source: tModule(tr, alert.source) })}</span>
                          </div>
                          {/* Dayanak — KpiCard.dataSource ile ayni sozlesme */}
                          {alert.dataSource && (
                            <p className="mt-1.5 font-mono text-xs text-surface-400 break-words">
                              {alert.dataSource}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          {!alert.acknowledged && (
                            <Tooltip content={t('alerts.acknowledgeOne')}>
                              <button
                                onClick={() => handleAcknowledge(alert.id)}
                                className="flex items-center gap-1 px-3 py-1.5 text-sm text-surface-600 border border-surface-200 sm:border-transparent hover:text-surface-900 hover:bg-surface-100 rounded-lg transition-colors"
                              >
                                <Check className="w-4 h-4" />
                                <span>{t('alerts.acknowledge')}</span>
                              </button>
                            </Tooltip>
                          )}
                          {alert.acknowledged && (
                            <span className="flex items-center gap-1 sm:px-3 py-1.5 text-sm text-green-600">
                              <CheckCircle className="w-4 h-4" />
                              <span>{t('alerts.acknowledged')}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {filteredAlerts.length > 0 && (
            <div className="p-3 lg:p-4 border-t border-surface-200 flex items-center justify-between text-sm text-surface-500">
              <span>{t('alerts.showing', { shown: filteredAlerts.length, total: alerts.length })}</span>
              <button className="btn-inline text-primary-600 hover:text-primary-700 font-medium">
                {t('alerts.loadMore')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
