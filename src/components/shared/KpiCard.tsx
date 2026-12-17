import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatQuantity, tCluster, tKpiDefinition, tKpiLabel, tModule, tUnit } from '../../i18n/dataLabels';
import type { KpiData, KpiCluster } from '../../types';

interface KpiCardProps {
  kpi: KpiData;
  size?: 'sm' | 'md' | 'lg';
}

const clusterColors: Record<KpiCluster, { bg: string; border: string; text: string; line: string }> = {
  delivery: { bg: 'bg-delivery-light', border: 'border-delivery', text: 'text-delivery-dark', line: '#3b82f6' },
  cost: { bg: 'bg-cost-light', border: 'border-cost', text: 'text-cost-dark', line: '#f59e0b' },
  stock: { bg: 'bg-stock-light', border: 'border-stock', text: 'text-stock-dark', line: '#10b981' },
  resource: { bg: 'bg-resource-light', border: 'border-resource', text: 'text-resource-dark', line: '#8b5cf6' },
  energy: { bg: 'bg-energy-light', border: 'border-energy', text: 'text-energy-dark', line: '#ec4899' },
};

/**
 * Dusuk degerin iyi oldugu KPI'lar. Eskiden etikette "defect", "lead time" gibi
 * sozcukler araniyordu; gec teslimat, tasima suresi, yeniden isleme ve kalite
 * bekletme orani bu aramaya takilmadigi icin hedefi kacirdigi halde %100 yesil
 * gorunuyordu (IDE incelemesi, 10 Aralik 2026).
 */
const LOWER_IS_BETTER = new Set([
  'defect-rate',
  'lead-time',
  'energy-per-unit',
  'carbon-footprint',
  'late-delivery-rate',
  'avg-transit-time',
  'rework-rate',
  'quality-hold-rate',
]);

export default function KpiCard({ kpi, size = 'md' }: KpiCardProps) {
  const tr = useLanguage();
  const { t, formatNumber, formatPercent } = tr;
  const label = tKpiLabel(tr, kpi);
  const lowerIsBetter = LOWER_IS_BETTER.has(kpi.id);
  const [showInfo, setShowInfo] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const colors = clusterColors[kpi.cluster];
  const sparklineData = kpi.sparklineData?.map((value, index) => ({ index, value })) || [];
  const hasMetadata = kpi.definition || kpi.dataSource || kpi.helpUrl;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0 });
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setShowInfo(false), 120);
  };

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  // Close on scroll so popover never drifts out of sync
  useEffect(() => {
    if (!showInfo) return;
    const close = () => setShowInfo(false);
    window.addEventListener('scroll', close, true);
    return () => window.removeEventListener('scroll', close, true);
  }, [showInfo]);

  useEffect(() => {
    if (!showInfo || !buttonRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();
    const popoverW = 272;
    const popoverH = popoverRef.current?.offsetHeight ?? 180;
    const margin = 8;

    // Horizontal: align right edge to button's right, clamp within viewport
    let left = rect.right - popoverW;
    left = Math.max(margin, Math.min(left, window.innerWidth - popoverW - margin));

    // Vertical: prefer below button; flip above if not enough room
    let top = rect.bottom + 6;
    if (top + popoverH > window.innerHeight - margin) {
      top = rect.top - popoverH - 6;
    }
    // Final clamp so it never goes above viewport
    top = Math.max(margin, top);

    setPopoverPos({ top, left });
  }, [showInfo]);

  // Ok yonu degisimi, renk ise degisimin iyi mi kotu mu oldugunu gosterir
  const trendIsGood = kpi.trend ? (lowerIsBetter ? kpi.trend < 0 : kpi.trend > 0) : null;
  const trendColor = trendIsGood === null ? 'text-surface-500' : trendIsGood ? 'text-green-600' : 'text-red-600';
  const TrendIcon = !kpi.trend ? Minus : kpi.trend > 0 ? TrendingUp : TrendingDown;

  const progress = !kpi.target
    ? null
    : Math.min(100, (lowerIsBetter ? kpi.target / kpi.value : kpi.value / kpi.target) * 100);

  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-5',
  };

  // Sabit yukseklik DEGIL, en az yukseklik: iki satira inen baslik
  // ("Production Throughput", "End-to-End Lead Time") degerin uzerine
  // binmesin, kart uzasin. Ayni satirdaki kartlar grid ile esit boy kalir.
  const cardHeight = {
    sm: 'min-h-32',
    md: 'min-h-36',
    lg: 'min-h-40',
  };

  return (
    <div className={`kpi-card border-l-4 ${colors.border} ${sizeClasses[size]} ${cardHeight[size]} flex flex-col overflow-hidden relative`}>
      <div className="flex items-start justify-between mb-2 flex-shrink-0">
        <span className="text-sm font-medium text-surface-600 pr-2 min-w-0 break-words leading-tight">{label}</span>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {hasMetadata && (
            <>
              <button
                ref={buttonRef}
                type="button"
                onMouseEnter={() => { cancelClose(); setShowInfo(true); }}
                onMouseLeave={scheduleClose}
                onFocus={() => { cancelClose(); setShowInfo(true); }}
                onBlur={scheduleClose}
                className="btn-inline text-surface-400 hover:text-surface-600 transition-colors"
                aria-label={t('dcard.info', { name: label })}
              >
                <Info className="w-4 h-4" />
              </button>
              {showInfo && createPortal(
                <div
                  ref={popoverRef}
                  onMouseEnter={cancelClose}
                  onMouseLeave={scheduleClose}
                  className="fixed z-[9999] rounded-xl border border-surface-200 bg-white shadow-2xl overflow-hidden"
                  style={{ top: popoverPos.top, left: popoverPos.left, width: 272 }}
                >
                  <div className="px-3 pt-2.5 pb-2 bg-surface-50 border-b border-surface-100">
                    <span className="text-xs font-bold text-surface-800">{label}</span>
                  </div>
                  <div className="p-3 space-y-2.5">
                    {kpi.definition && (
                      <div>
                        <span className="text-xs font-semibold text-surface-600 uppercase tracking-wide">{t('dcard.definition')}</span>
                        <p className="text-xs text-surface-500 mt-0.5 leading-relaxed">{tKpiDefinition(tr, kpi)}</p>
                      </div>
                    )}
                    {kpi.dataSource && (
                      <div>
                        <span className="text-xs font-semibold text-surface-600 uppercase tracking-wide">{t('dcard.dataSource')}</span>
                        <p className="text-xs text-surface-500 mt-0.5">{tModule(tr, kpi.dataSource)}</p>
                      </div>
                    )}
                    {kpi.helpUrl && (
                      <div className="pt-1.5 border-t border-surface-100">
                        <Link
                          to={kpi.helpUrl}
                          className="text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors"
                        >
                          {t('dcard.viewHelp')}
                        </Link>
                      </div>
                    )}
                  </div>
                </div>,
                document.body
              )}
            </>
          )}
          <span className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
            {tCluster(tr, kpi.cluster)}
          </span>
        </div>
      </div>

      <div className="flex items-end justify-between gap-2 flex-1 min-h-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-1">
            <span className="text-2xl font-semibold text-surface-900">
              {formatNumber(kpi.value)}
            </span>
            <span className="text-sm text-surface-500">{tUnit(tr, kpi.unit)}</span>
          </div>

          {kpi.trend !== undefined && (
            <div className={`flex items-center gap-1 mt-1 ${trendColor}`}>
              <TrendIcon className="w-4 h-4" aria-hidden="true" />
              <span className="text-sm font-medium">
                {kpi.trend > 0 ? '+' : ''}{formatPercent(kpi.trend)}
              </span>
            </div>
          )}
        </div>

        {sparklineData.length > 0 && (
          <div className="w-16 h-8 flex-shrink-0 overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparklineData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={colors.line}
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {progress !== null && (
        <div className="mt-2 flex-shrink-0">
          <div className="flex items-center justify-between text-xs text-surface-500 mb-1">
            <span className="min-w-0">{t('dcard.targetValue', { value: formatQuantity(tr, kpi.target!, kpi.unit) })}</span>
            <span className="flex-shrink-0 ml-2">{formatPercent(Math.round(progress))}</span>
          </div>
          <div className="h-1.5 bg-surface-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                progress >= 100 ? 'bg-green-500' : progress >= 80 ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
