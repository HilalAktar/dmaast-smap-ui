import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { GitCompare, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatQuantity } from '../../i18n/dataLabels';
import { useChartTheme } from '../../theme/chartTheme';

/** `name` ve `unit` cagiran sayfadan cevrilmis gelir; burada yeniden cevrilmez. */
export interface ComparisonMetric {
  id: string;
  name: string;
  currentValue: number;
  scenarioValue: number;
  unit: string;
  format?: 'number' | 'percentage' | 'currency';
  higherIsBetter?: boolean;
}

export interface ComparisonChartData {
  label: string;
  current: number;
  scenario: number;
}

interface ComparisonViewProps {
  metrics: ComparisonMetric[];
  chartData?: ComparisonChartData[];
  chartType?: 'bar' | 'line';
  title?: string;
  showChart?: boolean;
}

export default function ComparisonView({
  metrics,
  chartData,
  chartType = 'bar',
  title,
  showChart = true,
}: ComparisonViewProps) {
  const chart = useChartTheme();
  const tr = useLanguage();
  const { t, locale, formatNumber, formatPercent, formatValue } = tr;

  const formatMetric = (value: number, format?: ComparisonMetric['format'], unit?: string) => {
    if (format === 'currency') {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    }
    if (format === 'percentage') {
      return formatPercent(Math.round(value * 10) / 10);
    }
    return unit ? formatQuantity(tr, value, unit) : formatNumber(value);
  };

  // Ok degisimin yonunu, renk ve `label` iyi mi kotu mu oldugunu soyler
  const getChangeIndicator = (current: number, scenario: number, higherIsBetter = true) => {
    const raw = ((scenario - current) / current) * 100;
    // 0 / 0: degisim yok
    const change = Number.isNaN(raw) ? 0 : raw;
    const isPositive = higherIsBetter ? change > 0 : change < 0;
    const isNeutral = Math.abs(change) < 0.5;

    if (isNeutral) {
      return {
        icon: Minus,
        tone: 'bg-surface-100 text-surface-600',
        label: t('compare.noChange'),
        value: formatPercent(0),
      };
    }

    return {
      icon: change > 0 ? TrendingUp : TrendingDown,
      tone: isPositive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800',
      label: t(isPositive ? 'compare.better' : 'compare.worse'),
      value: `${change > 0 ? '+' : ''}${formatPercent(Math.round(change * 10) / 10)}`,
    };
  };

  const generatedChartData: ComparisonChartData[] = chartData || metrics.map(m => ({
    label: m.name,
    current: m.currentValue,
    scenario: m.scenarioValue,
  }));

  const tooltipStyle = { borderRadius: '8px', fontSize: '12px' };

  return (
    <div className="bg-white rounded-xl shadow-card overflow-hidden">
      <div className="flex items-center gap-3 p-4 border-b border-surface-200">
        <div className="p-2 bg-teal-100 rounded-lg flex-shrink-0">
          <GitCompare className="w-5 h-5 text-teal-600" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold text-surface-900 break-words">{title ?? t('compare.title')}</h3>
          <p className="text-sm text-surface-500">{t('compare.subtitle')}</p>
        </div>
      </div>

      <div className="p-4 space-y-6">
        <div>
          <h4 className="text-sm font-medium text-surface-700 mb-3">{t('compare.metrics')}</h4>
          {/* Dar alanda her satir, degerleri etiketli bir karta doner (table-cards) */}
          <div className="table-box overflow-x-auto">
            <table className="table-cards w-full text-sm">
              <thead>
                <tr className="border-b border-surface-200">
                  <th scope="col" className="text-left py-2 pr-3 font-medium text-surface-600">{t('compare.metric')}</th>
                  <th scope="col" className="text-right py-2 px-3 font-medium text-surface-600">{t('compare.current')}</th>
                  <th scope="col" className="text-right py-2 px-3 font-medium text-surface-600">{t('compare.scenario')}</th>
                  <th scope="col" className="text-right py-2 pl-3 font-medium text-surface-600">{t('compare.change')}</th>
                </tr>
              </thead>
              <tbody>
                {metrics.map(metric => {
                  const indicator = getChangeIndicator(metric.currentValue, metric.scenarioValue, metric.higherIsBetter);
                  const Icon = indicator.icon;

                  return (
                    <tr key={metric.id} className="border-b border-surface-100">
                      <td className="py-2.5 pr-3 font-medium text-surface-900">
                        <span className="min-w-0 break-words">{metric.name}</span>
                      </td>
                      <td data-label={t('compare.current')} className="py-2.5 px-3 text-right tabular-nums text-surface-600">
                        <span className="whitespace-nowrap">{formatMetric(metric.currentValue, metric.format, metric.unit)}</span>
                      </td>
                      <td data-label={t('compare.scenario')} className="py-2.5 px-3 text-right tabular-nums font-medium text-primary-600">
                        <span className="whitespace-nowrap">{formatMetric(metric.scenarioValue, metric.format, metric.unit)}</span>
                      </td>
                      <td data-label={t('compare.change')} className="py-2.5 pl-3 text-right">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium tabular-nums whitespace-nowrap ${indicator.tone}`}
                          title={indicator.label}
                        >
                          <Icon className="w-3 h-3" aria-hidden="true" />
                          {indicator.value}
                          <span className="sr-only">{indicator.label}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {showChart && generatedChartData.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-surface-700 mb-3">{t('compare.visual')}</h4>
            <div className="h-72 2xl:h-80 bg-surface-50 rounded-lg p-3">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'bar' ? (
                  <BarChart
                    data={generatedChartData}
                    layout="vertical"
                    margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} horizontal={true} vertical={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }} stroke={chart.axis} tickFormatter={formatValue} />
                    <YAxis dataKey="label" type="category" tick={{ fontSize: 10 }} stroke={chart.axis} width={88} />
                    <Tooltip formatter={formatValue} contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar dataKey="current" fill={chart.baseline} name={t('compare.current')} radius={[0, 4, 4, 0]} />
                    <Bar dataKey="scenario" fill={chart.primary} name={t('compare.scenario')} radius={[0, 4, 4, 0]} />
                  </BarChart>
                ) : (
                  <LineChart
                    data={generatedChartData}
                    margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke={chart.axis} />
                    <YAxis tick={{ fontSize: 11 }} stroke={chart.axis} tickFormatter={formatValue} />
                    <Tooltip formatter={formatValue} contentStyle={tooltipStyle} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="current"
                      stroke={chart.baseline}
                      strokeWidth={2}
                      dot={{ fill: chart.baseline, r: 4 }}
                      name={t('compare.current')}
                    />
                    <Line
                      type="monotone"
                      dataKey="scenario"
                      stroke={chart.primary}
                      strokeWidth={2}
                      dot={{ fill: chart.primary, r: 4 }}
                      name={t('compare.scenario')}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
