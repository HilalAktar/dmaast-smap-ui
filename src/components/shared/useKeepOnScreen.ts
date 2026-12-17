import { useLayoutEffect, useRef, useState } from 'react';

const MARGIN = 8;

/**
 * Acilan kutu ekranin sagindan ya da solundan tasiyorsa iceri kaydirir.
 * Dondurdugu `ref` kutuya, `style` da ayni kutuya verilir.
 */
export function useKeepOnScreen<T extends HTMLElement>(open: boolean, content: string) {
  const ref = useRef<T>(null);
  const [shift, setShift] = useState(0);

  useLayoutEffect(() => {
    if (!open || !ref.current) {
      setShift(0);
      return;
    }
    const { left, right } = ref.current.getBoundingClientRect();
    // clientWidth: kaydirma cubugu varsa altinda kalmasin
    const width = document.documentElement.clientWidth;
    if (right > width - MARGIN) setShift(width - MARGIN - right);
    else if (left < MARGIN) setShift(MARGIN - left);
  }, [open, content]);

  return { ref, style: shift ? { transform: `translateX(${shift}px)` } : undefined };
}
