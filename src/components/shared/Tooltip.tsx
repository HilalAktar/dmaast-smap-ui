import { useLayoutEffect, useRef, useState, ReactNode } from 'react';

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export default function Tooltip({ content, children, position = 'top' }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);

  // Kutu ekranin disina tasiyorsa iceri kaydirilir; ok dugmeyi gostermeye devam eder
  useLayoutEffect(() => {
    if (!isVisible || !boxRef.current) {
      setShift(0);
      return;
    }
    const margin = 8;
    const { left, right } = boxRef.current.getBoundingClientRect();
    if (right > window.innerWidth - margin) setShift(window.innerWidth - margin - right);
    else if (left < margin) setShift(margin - left);
  }, [isVisible, content]);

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
      className="relative inline-flex"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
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
            style={shift ? { transform: `translateX(${shift}px)` } : undefined}
            className="bg-ink-800 text-white text-xs px-2 py-1.5 rounded-md whitespace-nowrap shadow-lg dark:ring-1 dark:ring-white/15"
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
