import { useState } from 'react';
import { FileText, Printer, Download, X, Calendar, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import Tooltip from './Tooltip';

const SECTIONS = [
  { id: 'summary', checked: true },
  { id: 'metrics', checked: true },
  { id: 'comparison', checked: true },
  { id: 'impacts', checked: true },
  { id: 'charts', checked: true },
  { id: 'recommendations', checked: false },
  { id: 'rawdata', checked: false },
] as const;

type ExportSection = { id: (typeof SECTIONS)[number]['id']; checked: boolean };

interface ExportPanelProps {
  title?: string;
  reportTitle?: string;
  onExport?: (format: 'pdf' | 'print', sections: string[]) => void;
}

export default function ExportPanel({
  title,
  reportTitle: customReportTitle,
  onExport,
}: ExportPanelProps) {
  const { t, language, formatDate, formatDateTime } = useLanguage();
  const reportTitle = customReportTitle ?? t('export.title');
  const [isOpen, setIsOpen] = useState(false);
  const [sections, setSections] = useState<ExportSection[]>([...SECTIONS]);

  const toggleSection = (id: string) => {
    setSections(prev =>
      prev.map(s => (s.id === id ? { ...s, checked: !s.checked } : s))
    );
  };

  const handleExport = (format: 'pdf' | 'print') => {
    const selectedSections = sections.filter(s => s.checked).map(s => s.id);

    if (format === 'print') {
      const printContent = document.getElementById('printable-content');
      if (printContent) {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(`
            <!DOCTYPE html>
            <html lang="${language}">
              <head>
                <title>${reportTitle}</title>
                <style>
                  body {
                    font-family: system-ui, -apple-system, sans-serif;
                    padding: 40px;
                    max-width: 1000px;
                    margin: 0 auto;
                    color: #1f2937;
                  }
                  .report-header {
                    text-align: center;
                    margin-bottom: 32px;
                    padding-bottom: 16px;
                    border-bottom: 2px solid #e5e7eb;
                  }
                  .report-header h1 {
                    font-size: 24px;
                    font-weight: 700;
                    margin: 0 0 8px 0;
                  }
                  .report-header .date {
                    color: #6b7280;
                    font-size: 14px;
                  }
                  .section {
                    margin-bottom: 24px;
                    page-break-inside: avoid;
                  }
                  .section h2 {
                    font-size: 18px;
                    font-weight: 600;
                    margin: 0 0 12px 0;
                    padding-bottom: 8px;
                    border-bottom: 1px solid #e5e7eb;
                  }
                  table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 8px;
                  }
                  th, td {
                    padding: 8px 12px;
                    text-align: left;
                    border: 1px solid #e5e7eb;
                  }
                  th {
                    background: #f9fafb;
                    font-weight: 600;
                  }
                  .metric-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 16px;
                    margin-top: 12px;
                  }
                  .metric-card {
                    padding: 12px;
                    border: 1px solid #e5e7eb;
                    border-radius: 8px;
                  }
                  .metric-card .label {
                    font-size: 12px;
                    color: #6b7280;
                    margin-bottom: 4px;
                  }
                  .metric-card .value {
                    font-size: 20px;
                    font-weight: 700;
                  }
                  .positive { color: #059669; }
                  .negative { color: #dc2626; }
                  @media print {
                    body { padding: 20px; }
                    .no-print { display: none; }
                  }
                </style>
              </head>
              <body>
                <div class="report-header">
                  <h1>${reportTitle}</h1>
                  <p class="date">${t('export.generated', { date: formatDateTime(new Date()) })}</p>
                </div>
                ${printContent.innerHTML}
              </body>
            </html>
          `);
          printWindow.document.close();
          printWindow.print();
        }
      }
    }

    onExport?.(format, selectedSections);
    setIsOpen(false);
  };

  const selectAll = () => {
    setSections(prev => prev.map(s => ({ ...s, checked: true })));
  };

  const selectNone = () => {
    setSections(prev => prev.map(s => ({ ...s, checked: false })));
  };

  return (
    <>
      <Tooltip content={t('export.tooltip')}>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-3 py-2 text-sm text-surface-600 hover:bg-surface-100 rounded-lg transition-colors"
        >
          <FileText className="w-4 h-4" />
          <span>{t('common.export')}</span>
        </button>
      </Tooltip>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full mx-4 max-h-[90vh] supports-[height:100dvh]:max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-surface-200">
              <h2 className="text-lg font-semibold text-surface-900">{title ?? t('export.title')}</h2>
              <Tooltip content={t('export.close')} position="bottom">
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-surface-400 hover:text-surface-600 rounded-lg transition-colors"
                  aria-label={t('export.close')}
                >
                  <X className="w-5 h-5" />
                </button>
              </Tooltip>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-2 mb-4 text-sm text-surface-500">
                <Calendar className="w-4 h-4" />
                <span>{t('export.reportDate', { date: formatDate(new Date()) })}</span>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-surface-700">{t('export.include')}</h3>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      onClick={selectAll}
                      className="btn-inline text-primary-600 hover:text-primary-700"
                    >
                      {t('export.selectAll')}
                    </button>
                    <span className="text-surface-300">|</span>
                    <button
                      onClick={selectNone}
                      className="btn-inline text-primary-600 hover:text-primary-700"
                    >
                      {t('export.selectNone')}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  {sections.map(section => (
                    <label
                      key={section.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={section.checked}
                        onChange={() => toggleSection(section.id)}
                        className="h-4 w-4 flex-shrink-0 accent-primary-500"
                      />
                      <span className="text-sm text-surface-700">{t(`export.${section.id}`)}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-t border-surface-200 bg-surface-50">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-sm text-surface-600 hover:bg-surface-200 rounded-lg transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={() => setSections([...SECTIONS])}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t('common.reset')}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Tooltip content={t('export.printTooltip')}>
                  <button
                    onClick={() => handleExport('print')}
                    disabled={!sections.some(s => s.checked)}
                    className="flex items-center gap-2 px-4 py-2 text-sm border border-surface-200 rounded-lg hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Printer className="w-4 h-4" />
                    {t('export.print')}
                  </button>
                </Tooltip>
                <Tooltip content={t('export.pdfTooltip')}>
                  <button
                    onClick={() => handleExport('pdf')}
                    disabled={!sections.some(s => s.checked)}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="w-4 h-4" />
                    {t('export.pdf')}
                  </button>
                </Tooltip>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
