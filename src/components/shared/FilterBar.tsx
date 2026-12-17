import { Filter, Calendar, ChevronDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import AutoRefresh from './AutoRefresh';

interface FilterOption {
  value: string;
  label: string;
}

interface FilterBarProps {
  timeRanges?: FilterOption[];
  productLines?: FilterOption[];
  products?: FilterOption[];
  onFilterChange?: (filters: Record<string, string>) => void;
  onRefresh?: () => void;
  showAutoRefresh?: boolean;
  /** Cubugun sonundaki sayfaya ozel dugmeler (ornegin disa aktar) */
  actions?: ReactNode;
}

export default function FilterBar({
  timeRanges: customTimeRanges,
  productLines: customLines,
  products: customProducts,
  onFilterChange,
  onRefresh,
  showAutoRefresh = true,
  actions,
}: FilterBarProps) {
  const { t } = useLanguage();
  const timeRanges = customTimeRanges ?? [
    { value: '24h', label: t('filter.last24h') },
    { value: '7d', label: t('filter.last7d') },
    { value: '30d', label: t('filter.last30d') },
    { value: '90d', label: t('filter.last90d') },
  ];
  const productLines = customLines ?? [
    { value: 'all', label: t('filter.allLines') },
    ...[1, 2, 3].map((n) => ({ value: `line-${n}`, label: t('filter.line', { n }) })),
  ];
  const products = customProducts ?? [
    { value: 'all', label: t('filter.allProducts') },
    ...['A', 'B', 'C'].map((id) => ({ value: `prod-${id.toLowerCase()}`, label: t('filter.product', { id }) })),
  ];
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const [selectedLine, setSelectedLine] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  // Kapali dugme, varsayilandan farkli kac filtre oldugunu soyler
  const activeCount = [selectedTimeRange !== '7d', selectedLine !== 'all', selectedProduct !== 'all'].filter(Boolean).length;

  const handleFilterChange = (key: string, value: string) => {
    if (key === 'timeRange') {
      setSelectedTimeRange(value);
    } else if (key === 'line') {
      setSelectedLine(value);
    } else if (key === 'product') {
      setSelectedProduct(value);
    }

    onFilterChange?.({
      timeRange: key === 'timeRange' ? value : selectedTimeRange,
      line: key === 'line' ? value : selectedLine,
      product: key === 'product' ? value : selectedProduct,
    });
  };

  const handleReset = () => {
    setSelectedTimeRange('7d');
    setSelectedLine('all');
    setSelectedProduct('all');
    onFilterChange?.({
      timeRange: '7d',
      line: 'all',
      product: 'all',
    });
  };

  const handleRefresh = () => {
    onRefresh?.();
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 sm:py-3 lg:px-6 bg-white border-b border-surface-200">
      {/* Telefonda filtreler tek dugmede toplanir: sayfa icerigi ilk ekranda kalir */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="sm:hidden flex items-center gap-2 px-3 py-2 text-sm text-surface-700 border border-surface-200 rounded-lg"
      >
        <Filter className="w-4 h-4 text-surface-500" />
        <span className="font-medium">{t('filter.toggle')}</span>
        {activeCount > 0 && (
          <span className="px-1.5 rounded-full bg-primary-500 text-white text-xs font-semibold leading-5">{activeCount}</span>
        )}
        <ChevronDown className={`w-4 h-4 text-surface-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <div
        id={panelId}
        className={`${isOpen ? 'flex' : 'hidden'} sm:flex order-last sm:order-none w-full sm:w-auto flex-wrap items-center gap-3`}
      >
        <div className="hidden sm:flex items-center gap-2 text-sm text-surface-600">
          <Filter className="w-4 h-4" />
          <span>{t('filter.title')}</span>
        </div>

        <div className="w-full sm:w-auto grid grid-cols-1 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <div className="relative">
            <select
              value={selectedTimeRange}
              onChange={(e) => handleFilterChange('timeRange', e.target.value)}
              className="w-full appearance-none pl-8 pr-8 py-1.5 text-sm border border-surface-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
              aria-label={t('filter.timeRangeLabel')}
            >
              {timeRanges.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Calendar className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
            <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={selectedLine}
              onChange={(e) => handleFilterChange('line', e.target.value)}
              className="w-full appearance-none px-3 pr-8 py-1.5 text-sm border border-surface-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
              aria-label={t('filter.lineLabel')}
            >
              {productLines.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={selectedProduct}
              onChange={(e) => handleFilterChange('product', e.target.value)}
              className="w-full appearance-none px-3 pr-8 py-1.5 text-sm border border-surface-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
              aria-label={t('filter.productLabel')}
            >
              {products.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
          </div>

          <button
            onClick={handleReset}
            className="btn-inline justify-self-start px-1 py-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            {t('common.reset')}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-3 ml-auto">
        {showAutoRefresh && (
          <AutoRefresh
            intervalMs={60000}
            onRefresh={handleRefresh}
            showLastUpdated={true}
          />
        )}
        {actions}
      </div>
    </div>
  );
}
