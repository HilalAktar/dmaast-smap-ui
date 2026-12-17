import { useState, useEffect, useRef } from 'react';
import { HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useKeepOnScreen } from './useKeepOnScreen';

interface HelpPopoverProps {
  text: string;
  linkTo?: string;
  linkLabel?: string;
  position?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
}

export default function HelpPopover({
  text,
  linkTo = '/help',
  linkLabel,
  position = 'bottom-left',
}: HelpPopoverProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // Basligin sonundaki simge telefonda saga yakin: kutu ekranin disina cikiyordu
  const { ref: boxRef, style: boxStyle } = useKeepOnScreen<HTMLDivElement>(open, text);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const positionClasses: Record<string, string> = {
    'bottom-left': 'top-full right-0 mt-2',
    'bottom-right': 'top-full left-0 mt-2',
    'top-left': 'bottom-full right-0 mb-2',
    'top-right': 'bottom-full left-0 mb-2',
  };

  return (
    <div className="relative inline-flex" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="btn-inline inline-flex items-center justify-center"
        aria-label={t('common.help')}
        aria-expanded={open}
      >
        <HelpCircle className="w-4 h-4 text-surface-400 hover:text-primary-500 cursor-pointer transition-colors" />
      </button>
      {open && (
        <div ref={boxRef} style={boxStyle} className={`absolute z-50 ${positionClasses[position]} w-72 max-w-[calc(100vw-1rem)]`}>
          <div className="bg-white border border-surface-200 rounded-lg shadow-lg p-3 text-left font-normal">
            <p className="text-xs text-surface-600 leading-relaxed">{text}</p>
            <Link
              to={linkTo}
              className="inline-block mt-2 text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors"
            >
              {linkLabel ?? t('common.learnMore')} &rarr;
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
