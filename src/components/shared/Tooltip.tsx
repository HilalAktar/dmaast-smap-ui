import { useState, ReactNode } from 'react';
import { useKeepOnScreen } from './useKeepOnScreen';

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  /** Sarmalayan ogenin yerlesimi (ornegin telefonda tam genislik) */
  className?: string;
}

export default function Tooltip({ content, children, position = 'top', className = '' }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  // Kutu ekranin disina tasiyorsa iceri kaydirilir; ok dugmeyi gostermeye devam eder
  const { ref: boxRef, style: boxStyle } = useKeepOnScreen<HTMLDivElement>(isVisible, content);

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const arrowClasses = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-ink-800 border-x-transparent border-b-transparent',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-ink-800 border-x-transparent border-t-transparent',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-ink-800 border-y-transparent border-r-transparent',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-ink-800 border-y-transparent border-l-transparent',
  };

  return (
    <div
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      // Yalniz klavye odagi: dokunarak acilan menude odak koda verilince ipucu belirmesin
      onFocus={(event) => { if (event.target.matches(':focus-visible')) setIsVisible(true); }}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          className={`absolute z-50 ${positionClasses[position]} pointer-events-none`}
          role="tooltip"
        >
          <div
            ref={boxRef}
            style={boxStyle}
            className="bg-ink-800 text-white text-xs px-2 py-1.5 rounded-md w-max max-w-[min(20rem,calc(100vw-1rem))] shadow-lg dark:ring-1 dark:ring-white/15"
          >
            {content}
          </div>
          <div
            className={`absolute w-0 h-0 border-4 ${arrowClasses[position]}`}
          />
        </div>
      )}
    </div>
  );
}
