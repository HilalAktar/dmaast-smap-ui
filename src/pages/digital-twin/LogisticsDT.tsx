import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  LabelList,
} from 'recharts';
import { Truck, Clock, MapPin, ArrowUpRight } from 'lucide-react';
import Header from '../../components/layout/Header';
import HelpPopover from '../../components/shared/HelpPopover';
import CardGrid, { SplitGrid } from '../../components/shared/CardGrid';
import FilterBar from '../../components/shared/FilterBar';
import KpiCard from '../../components/shared/KpiCard';
import { getVisibleKpis } from '../../data/pageLayouts';
import { usePageLayout } from '../../hooks/usePageLayout';
import { useChartTheme } from '../../theme/chartTheme';
import { useLanguage } from '../../contexts/LanguageContext';

const shipmentData = [
  { status: 'logi.shipInTransit', count: 234, color: 'bg-blue-500' },
  { status: 'logi.shipDelivered', count: 1847, color: 'bg-green-500' },
  { status: 'logi.shipPending', count: 89, color: 'bg-amber-500' },
  { status: 'logi.shipDelayed', count: 23, color: 'bg-red-500' },
] as const;

const transitTimeData = [
  { route: 'A', time: 1.8, target: 2.0 },
  { route: 'B', time: 2.5, target: 2.0 },
  { route: 'C', time: 1.9, target: 2.0 },
  { route: 'D', time: 2.8, target: 2.0 },
  { route: 'E', time: 2.1, target: 2.0 },
];

const volumeTrendData = [
  { date: 'Mon', inbound: 450, outbound: 420 },
  { date: 'Tue', inbound: 520, outbound: 480 },
  { date: 'Wed', inbound: 480, outbound: 510 },
  { date: 'Thu', inbound: 550, outbound: 530 },
  { date: 'Fri', inbound: 620, outbound: 580 },
  { date: 'Sat', inbound: 380, outbound: 350 },
  { date: 'Sun', inbound: 220, outbound: 200 },
] as const;

const activeShipments = [
  { id: 'SHP-2851', destination: 'Munich DC', eta: [2, 15], status: 'on-time', progress: 75 },
  { id: 'SHP-2852', destination: 'Berlin DC', eta: [4, 30], status: 'on-time', progress: 45 },
  { id: 'SHP-2853', destination: 'Hamburg Port', eta: [1, 45], status: 'delayed', progress: 82 },
  { id: 'SHP-2854', destination: 'Frankfurt Hub', eta: [3, 0], status: 'on-time', progress: 60 },
  { id: 'SHP-2855', destination: 'Stuttgart DC', eta: [5, 20], status: 'at-risk', progress: 30 },
];

export default function LogisticsDT() {
  const chart = useChartTheme();
  const { t, formatNumber, formatPercent, formatValue } = useLanguage();
  const layout = usePageLayout('logistics');
  const visibleKpis = getVisibleKpis(layout.items);
  const showVolumeTrend = layout.isVisible('volume-trend');
  const showRoutePerformance = layout.isVisible('route-performance');

  return (
    <div className="min-h-screen">
      <Header
        title={t('logi.title')}
        subtitle={t('logi.subtitle')}
      />
        <FilterBar />

      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
        {visibleKpis.length > 0 && (
          <CardGrid columns={visibleKpis.length}>
            {visibleKpis.map((kpi) => (
              <KpiCard key={kpi.id} kpi={kpi} />
            ))}
          </CardGrid>
        )}

        {layout.isVisible('shipment-stats') && (
        <CardGrid columns={shipmentData.length} variant="compact">
          {shipmentData.map((item) => (
            <div key={item.status} className="bg-white rounded-xl shadow-card p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className={`w-3 h-3 flex-shrink-0 rounded-full ${item.color}`} />
                <span className="text-xs text-surface-500">{t(item.status)}</span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-surface-900">{formatNumber(item.count)}</div>
              <div className="text-sm text-surface-500 mt-1">{t('logi.shipments')}</div>
            </div>
          ))}
        </CardGrid>
        )}

        {(showVolumeTrend || showRoutePerformance) && (
        <SplitGrid>
          {showVolumeTrend && (
          <div className="min-w-0 bg-white rounded-xl shadow-card p-4 sm:p-5">
            <h3 className="font-semibold text-surface-900 mb-4">{t('logi.volumeTrend')}</h3>
            <div className="h-72 2xl:h-96">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={volumeTrendData.map((d) => ({ ...d, date: t(`day.${d.date}`) }))} margin={{ top: 10, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke={chart.axis} />
                  <YAxis tick={{ fontSize: 12 }} stroke={chart.axis} width={40} tickFormatter={formatValue} />
                  <Tooltip formatter={formatValue} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="inbound"
                    stackId="1"
                    stroke={chart.primary}
                    fill={chart.primary}
                    fillOpacity={0.6}
                    name={t('dt.inbound')}
                  />
                  <Area
                    type="monotone"
                    dataKey="outbound"
                    stackId="2"
                    stroke="#2a9d8f"
                    fill="#2a9d8f"
                    fillOpacity={0.6}
                    name={t('dt.outbound')}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          )}

          {showRoutePerformance && (
          <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
            <h3 className="font-semibold text-surface-900 mb-4">{t('logi.routePerformance')}</h3>
            <div className="h-72 2xl:h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={transitTimeData.map((d) => ({ ...d, route: t('logi.route', { id: d.route }) }))} layout="vertical" margin={{ top: 5, right: 20, bottom: 5, left: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis type="number" tick={{ fontSize: 12 }} stroke={chart.axis} domain={[0, 4]} />
                  <YAxis dataKey="route" type="category" tick={{ fontSize: 11 }} stroke={chart.axis} width={55} />
                  <Tooltip formatter={formatValue} />
                  <Legend />
                  <Bar dataKey="time" fill={chart.primary} name={t('logi.timeDays')} radius={[0, 4, 4, 0]}>
                    <LabelList position="right" formatter={formatValue} fontSize={10} fill={chart.label} />
                  </Bar>
                  <Bar dataKey="target" fill={chart.target} name={t('logi.targetDays')} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          )}
        </SplitGrid>
        )}

        {layout.isVisible('active-shipments') && (
        <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-4">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-surface-900">{t('logi.activeShipments')}</h3>
              <HelpPopover
                text={t('logi.help')}
                linkTo="/help"
                linkLabel={t('logi.helpLink')}
                position="bottom-right"
              />
            </div>
            <button className="btn-inline text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1 whitespace-nowrap">
              {t('common.viewAll')} <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
          <div className="table-box overflow-x-auto">
            <table className="table-cards w-full">
              <thead>
                <tr className="border-b border-surface-200">
                  <th className="text-left py-3 px-2 xl:px-4 text-sm font-medium text-surface-600">{t('logi.thShipmentId')}</th>
                  <th className="text-left py-3 px-2 xl:px-4 text-sm font-medium text-surface-600">{t('logi.thDestination')}</th>
                  <th className="text-left py-3 px-2 xl:px-4 text-sm font-medium text-surface-600">{t('logi.thEta')}</th>
                  <th className="text-left py-3 px-2 xl:px-4 text-sm font-medium text-surface-600">{t('logi.thStatus')}</th>
                  <th className="text-left py-3 px-2 xl:px-4 text-sm font-medium text-surface-600">{t('logi.thProgress')}</th>
                </tr>
              </thead>
              <tbody>
                {activeShipments.map((shipment) => (
                  <tr key={shipment.id} className="border-b border-surface-100 hover:bg-surface-50">
                    <td className="py-3 px-2 xl:px-4">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-surface-400" />
                        <span className="font-medium text-surface-900 whitespace-nowrap">{shipment.id}</span>
                      </div>
                    </td>
                    <td data-label={t('logi.thDestination')} className="py-3 px-2 xl:px-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-surface-400" />
                        <span className="text-surface-700">{shipment.destination}</span>
                      </div>
                    </td>
                    <td data-label={t('logi.thEta')} className="py-3 px-2 xl:px-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-surface-400" />
                        <span className="text-surface-700 whitespace-nowrap">{t('logi.eta', { h: shipment.eta[0], m: String(shipment.eta[1]).padStart(2, '0') })}</span>
                      </div>
                    </td>
                    <td data-label={t('logi.thStatus')} className="py-3 px-2 xl:px-4">
                      <span className={`badge whitespace-nowrap ${
                        shipment.status === 'on-time' ? 'badge-success' :
                        shipment.status === 'delayed' ? 'badge-critical' :
                        'badge-warning'
                      }`}>
                        {t(shipment.status === 'on-time' ? 'dt.onTime' :
                           shipment.status === 'delayed' ? 'dt.delayed' : 'dt.atRisk')}
                      </span>
                    </td>
                    <td data-label={t('logi.thProgress')} className="py-3 px-2 xl:px-4">
                      <div className="flex flex-1 items-center justify-end gap-2">
                        <div className="flex-1 max-w-[12rem] lg:max-w-none min-w-[3rem] h-2 bg-surface-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              shipment.status === 'on-time' ? 'bg-green-500' :
                              shipment.status === 'delayed' ? 'bg-red-500' :
                              'bg-amber-500'
                            }`}
                            style={{ width: `${shipment.progress}%` }}
                          />
                        </div>
                        <span className="text-sm text-surface-600 w-12 whitespace-nowrap">{formatPercent(shipment.progress)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        )}
      </div>

    </div>
  );
}
