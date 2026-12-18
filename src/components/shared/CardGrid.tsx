import type { ReactNode } from 'react';

interface CardGridProps {
  /** Yer varsa yan yana dizilecek kart sayisi (genelde kart adedi) */
  columns: number;
  /**
   * compact: kucuk sayi kutulari, telefonda da ikiserli.
   * dense: kart icindeki dar kartlar, bes sutuna daha erken gecer.
   */
  variant?: 'default' | 'compact' | 'dense';
  children: ReactNode;
}

/**
 * Sutun sayisi ekrana degil, izgaranin GERCEK genisligine gore secilir
 * (src/index.css, "Responsive layout"). Kenar menu, buyuk yazi ve %200
 * yakinlastirma ayni kurala uyar: kart adi harf ortasindan bolunmez.
 */
export default function CardGrid({ columns, variant = 'default', children }: CardGridProps) {
  return (
    <div className="grid-box">
      <div className={`card-grid card-grid-${Math.min(Math.max(columns, 1), 6)} card-grid-${variant}`}>
        {children}
      </div>
    </div>
  );
}

interface SplitGridProps {
  /** Iki yarim; verilmezse ilk kart iki pay, ikincisi bir pay alir */
  even?: boolean;
  children: ReactNode;
}

/** Grafik + yan kart. Yer dar ise alt alta; tek kart kalirsa tum satiri alir. */
export function SplitGrid({ even = false, children }: SplitGridProps) {
  return (
    <div className="grid-box">
      <div className={`split-grid ${even ? 'split-grid-even' : ''}`}>{children}</div>
    </div>
  );
}
