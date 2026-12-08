import { useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { parseInputSeconds, type FieldConfig } from '../lib/settings';

/**
 * Campo numérico com rascunho: enquanto a pessoa digita, o texto fica livre;
 * ao sair do campo (ou Enter) o valor é limitado e gravado em segundos.
 * `previewSeconds` permite mostrar o efeito no display antes de confirmar.
 */
export function useNumericInput(
  valueSeconds: number,
  onCommit: (seconds: number) => void,
  cfg: FieldConfig
) {
  const [draft, setDraft] = useState<string | null>(null);

  const previewSeconds = draft === null ? valueSeconds : parseInputSeconds(draft, cfg);

  const inputProps = {
    type: 'number',
    inputMode: 'numeric' as const,
    min: cfg.min,
    max: cfg.max,
    value: draft ?? String(Math.round(valueSeconds / cfg.unit)),
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value.slice(0, 3);
      if (/^\d*$/.test(next)) setDraft(next);
    },
    onBlur: () => {
      if (draft === null) return;
      onCommit(parseInputSeconds(draft, cfg));
      setDraft(null);
    },
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') e.currentTarget.blur();
    },
  };

  return { previewSeconds, inputProps };
}
