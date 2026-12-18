interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  /** Ekran okuyucu adi (ACCESS-403) */
  label: string;
}

/**
 * Ac/kapa anahtari (TECH-312: tek tanim, her yerde ayni).
 *
 * Topuz mutlak konumla degil, dikeyde ortalanan bir flex ogesi olarak durur ve
 * kenarlik payi (2px) her zaman ayrilmistir. Boylece Lite Mode'un en az dugme
 * yuksekligi ve High Contrast'in 2px kenarligi topuzu kaydiramaz. Lite Mode'daki
 * 40px dokunma alani gorunmeyen ::after ile saglanir (index.css, .toggle-switch).
 */
export default function ToggleSwitch({ checked, onChange, label }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`toggle-switch relative inline-flex items-center flex-shrink-0 w-12 h-6 p-0.5 border-2 border-transparent rounded-full transition-colors ${
        checked ? 'bg-primary-500' : 'bg-surface-300'
      }`}
    >
      <span
        className={`toggle-knob w-4 h-4 bg-paper rounded-full transition-transform ${checked ? 'translate-x-6' : ''}`}
      />
    </button>
  );
}
