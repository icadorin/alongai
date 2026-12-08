import { useEffect, useState } from 'react';
import {
  MUTED_STORAGE_KEY,
  parseStoredSeconds,
  readStorage,
  writeStorage,
  type FieldConfig,
} from '../lib/settings';

/** Duração em segundos, lida e gravada no localStorage. */
export function usePersistentSeconds(cfg: FieldConfig) {
  const [seconds, setSeconds] = useState(() =>
    parseStoredSeconds(readStorage(cfg.storageKey), cfg)
  );

  useEffect(() => {
    writeStorage(cfg.storageKey, String(seconds));
  }, [cfg.storageKey, seconds]);

  return [seconds, setSeconds] as const;
}

export function usePersistentMuted() {
  const [muted, setMuted] = useState(() => readStorage(MUTED_STORAGE_KEY) === 'true');

  useEffect(() => {
    writeStorage(MUTED_STORAGE_KEY, String(muted));
  }, [muted]);

  return [muted, setMuted] as const;
}
