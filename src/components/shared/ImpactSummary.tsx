import { TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle, DollarSign, Zap, Leaf, Package } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import CardGrid from './CardGrid';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatQuantity } from '../../i18n/dataLabels';

export interface ImpactItem {
  id: string;
  /** Cagiran sayfa cevrilmis metni verir; burada yeniden cevrilmez */
  label: string;
  change: number;
  unit?: string;
  category: 'cost' | 'production' | 'energy' | 'sustainability' | 'quality' | 'time' | 'other';
  higherIsBetter?: boolean;
  severity?: 'low' | 'medium' | 'high';
}

interface ImpactSummaryProps {
  impacts: ImpactItem[];
  title?: string;
  scenarioName?: string;
}

const categoryIcons: Record<string, LucideIcon> = {
  cost: DollarSign,
  production: Package,
  energy: Zap,
  sustainability: Leaf,
  quality: CheckCircle,
  time: AlertTriangle,
  other: TrendingUp,
};

export default function ImpactSummary({
  impacts,
  title,
  scenarioName,
}: ImpactSummaryProps) {
  const tr = useLanguage();
  const { t, language, formatNumber } = tr;

  const getImpactStyle = (change: number, higherIsBetter = true) => {
    const isPositive = higherIsBetter ? change > 0 : change < 0;
    const isNeutral = Math.abs(change) < 0.5;

    if (isNeutral) {
      return {
        bg: 'bg-surface-100',
        border: 'border-surface-200',
        text: 'text-surface-600',
        icon: Minus,
      };
    }

    return {
      bg: isPositive ? 'bg-green-50' : 'bg-red-50',
      border: isPositive ? 'border-green-200' : 'border-red-200',
      text: isPositive ? 'text-green-700' : 'text-red-700',
      icon: change > 0 ? TrendingUp : TrendingDown,
    };
  };

  const getSeverityStyle = (severity?: string) => {
    switch (severity) {
      case 'high':
        return 'ring-2 ring-red-300 ring-offset-1';
      case 'medium':
        return 'ring-2 ring-amber-300 ring-offset-1';
      default:
        return '';
    }
  };

  // Isaret sayinin icinde kalir: renk tek basina anlam tasimaz
  const formatChange = (impact: ImpactItem) => {
    const value = Math.round(impact.change * 10) / 10 || 0;
    return `${value > 0 ? '+' : ''}${formatQuantity(tr, value, impact.unit || '%')}`;
  };

  const positiveImpacts = impacts.filter(i => {
    const isPositive = i.higherIsBetter !== false ? i.change > 0 : i.change < 0;
    return isPositive && Math.abs(i.change) >= 0.5;
  });

  const negativeImpacts = impacts.filter(i => {
    const isPositive = i.higherIsBetter !== false ? i.change > 0 : i.change < 0;
    return !isPositive && Math.abs(i.change) >= 0.5;
  });

  const neutralImpacts = impacts.filter(i => Math.abs(i.change) < 0.5);

  const overallScore = impacts.reduce((acc, impact) => {
    const weight = impact.severity === 'high' ? 3 : impact.severity === 'medium' ? 2 : 1;
    const effectiveChange = impact.higherIsBetter !== false ? impact.change : -impact.change;
    return acc + (effectiveChange * weight);
  }, 0) / impacts.length;

  const listSeparator = language === 'zh' ? '、' : ', ';

  const counters = [
    { key: 'impact.improvements', count: positiveImpacts.length, icon: TrendingUp, bg: 'bg-green-50', iconColor: 'text-green-600', number: 'text-green-700' },
    { key: 'impact.concerns', count: negativeImpacts.length, icon: TrendingDown, bg: 'bg-red-50', iconColor: 'text-red-600', number: 'text-red-700' },
    { key: 'impact.unchanged', count: neutralImpacts.length, icon: Minus, bg: 'bg-surface-50', iconColor: 'text-surface-600', number: 'text-surface-700' },
  ] as const;

  return (
    <div className="bg-white rounded-xl shadow-card overflow-hidden">
      <div className="p-4 border-b border-surface-200">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-surface-900">{title ?? t('impact.title')}</h3>
            {scenarioName && (
              <p className="text-sm text-surface-500 mt-0.5">{t('impact.scenario', { name: scenarioName })}</p>
            )}
          </div>
          <div className={`px-3 py-1.5 rounded-lg ${
            overallScore > 2 ? 'bg-green-100 text-green-800' :
            overallScore < -2 ? 'bg-red-100 text-red-800' :
            'bg-amber-100 text-amber-800'
          }`}>
            <span className="text-sm font-medium">
              {t(overallScore > 2 ? 'impact.outlookPositive' :
                 overallScore < -2 ? 'impact.outlookNegative' :
                 'impact.outlookMixed')}
            </span>
          </div>
        </div>
      </div>

      <div className="p-4">
        <CardGrid columns={impacts.length} variant="compact">
          {impacts.map(impact => {
            const style = getImpactStyle(impact.change, impact.higherIsBetter);
            const CategoryIcon = categoryIcons[impact.category] || TrendingUp;
            const ChangeIcon = style.icon;

            return (
              <div
                key={impact.id}
                className={`min-w-0 p-3 rounded-lg border ${style.bg} ${style.border} ${getSeverityStyle(impact.severity)}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <CategoryIcon className="w-4 h-4 flex-shrink-0 text-surface-500" aria-hidden="true" />
                  <span className="text-xs text-surface-600 min-w-0 break-words">{impact.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ChangeIcon className={`w-5 h-5 flex-shrink-0 ${style.text}`} aria-hidden="true" />
                  <span className={`text-lg font-bold tabular-nums ${style.text}`}>
                    {formatChange(impact)}
                  </span>
                </div>
              </div>
            );
          })}
        </CardGrid>

        {/* Dar ekranda alt alta, yer varsa yan yana: uzun sozcuk (de, da) kutuyu tasirmaz */}
        <div className="mt-4 pt-4 border-t border-surface-100">
          <div className="flex flex-wrap gap-3 text-center">
            {counters.map(counter => {
              const CounterIcon = counter.icon;
              return (
                <div key={counter.key} className={`flex-1 basis-44 min-w-0 p-3 rounded-lg ${counter.bg}`}>
                  <div className="flex flex-wrap items-center justify-center gap-1 mb-1">
                    <CounterIcon className={`w-4 h-4 flex-shrink-0 ${counter.iconColor}`} aria-hidden="true" />
                    <span className="text-sm font-medium text-surface-700 min-w-0 break-words">{t(counter.key)}</span>
                  </div>
                  <span className={`text-2xl font-bold tabular-nums ${counter.number}`}>{formatNumber(counter.count)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {(positiveImpacts.length > 0 || negativeImpacts.length > 0) && (
          <div className="mt-4 p-3 rounded-lg bg-surface-50 border border-surface-200">
            <h4 className="text-sm font-medium text-surface-700 mb-2">{t('impact.summary')}</h4>
            <div className="space-y-1 text-sm text-surface-600">
              {positiveImpacts.length > 0 && (
                <p className="flex flex-wrap gap-x-1.5">
                  <span className="text-green-700 font-medium">{t('impact.positive')}</span>
                  <span className="min-w-0 break-words">{positiveImpacts.map(i => i.label).join(listSeparator)}</span>
                </p>
              )}
              {negativeImpacts.length > 0 && (
                <p className="flex flex-wrap gap-x-1.5">
                  <span className="text-red-700 font-medium">{t('impact.attention')}</span>
                  <span className="min-w-0 break-words">{negativeImpacts.map(i => i.label).join(listSeparator)}</span>
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
