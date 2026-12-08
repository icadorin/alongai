import { useCallback, useEffect, useMemo, useRef } from 'react';
import bellStart from '../sounds/bell-start.mp3';
import bellFinish from '../sounds/bell-finish.mp3';
import mediumBell from '../sounds/medium-bell-ringing-far.mp3';
import championSound from '../sounds/champion-telecasted.mp3';

type Bell = 'start' | 'finish';
type Music = 'preparing' | 'stretching';

interface Sounds {
  bells: Record<Bell, HTMLAudioElement>;
  music: Record<Music, HTMLAudioElement>;
}

function createSounds(): Sounds {
  const loop = (src: string) => Object.assign(new Audio(src), { loop: true });
  return {
    bells: { start: new Audio(bellStart), finish: new Audio(bellFinish) },
    music: { preparing: loop(mediumBell), stretching: loop(championSound) },
  };
}

function play(audio: HTMLAudioElement) {
  audio.play().catch((error) => console.warn('Não foi possível tocar o som:', error));
}

/**
 * Sinos e músicas do timer. Os arquivos só são criados no primeiro uso (clique
 * em iniciar), o que evita baixar ~6 MB ao abrir a página e respeita o
 * bloqueio de autoplay. O mudo vale só para a música do alongamento.
 */
export function useTimerAudio(muted: boolean) {
  const soundsRef = useRef<Sounds | null>(null);
  const currentRef = useRef<Music | null>(null);
  const levelRef = useRef(1);
  const mutedRef = useRef(muted);

  const sounds = useCallback(() => (soundsRef.current ??= createSounds()), []);

  const applyVolume = useCallback(() => {
    const current = currentRef.current;
    if (!current || !soundsRef.current) return;
    const silenced = current === 'stretching' && mutedRef.current;
    soundsRef.current.music[current].volume = silenced ? 0 : levelRef.current;
  }, []);

  const stopMusic = useCallback(() => {
    const current = currentRef.current;
    if (current && soundsRef.current) {
      const audio = soundsRef.current.music[current];
      audio.pause();
      audio.currentTime = 0;
    }
    currentRef.current = null;
  }, []);

  const playMusic = useCallback(
    (name: Music) => {
      stopMusic();
      const audio = sounds().music[name];
      currentRef.current = name;
      levelRef.current = 1;
      audio.currentTime = 0;
      applyVolume();
      play(audio);
    },
    [sounds, stopMusic, applyVolume]
  );

  const playBell = useCallback(
    (name: Bell) => {
      const audio = sounds().bells[name];
      audio.currentTime = 0;
      play(audio);
    },
    [sounds]
  );

  const pauseMusic = useCallback(() => {
    const current = currentRef.current;
    if (current && soundsRef.current) soundsRef.current.music[current].pause();
  }, []);

  const resumeMusic = useCallback(() => {
    const current = currentRef.current;
    if (current && soundsRef.current) play(soundsRef.current.music[current]);
  }, []);

  const setLevel = useCallback(
    (level: number) => {
      levelRef.current = level;
      applyVolume();
    },
    [applyVolume]
  );

  const stopAll = useCallback(() => {
    stopMusic();
    if (soundsRef.current) {
      Object.values(soundsRef.current.bells).forEach((audio) => audio.pause());
    }
  }, [stopMusic]);

  useEffect(() => {
    mutedRef.current = muted;
    applyVolume();
  }, [muted, applyVolume]);

  useEffect(() => stopAll, [stopAll]);

  return useMemo(
    () => ({ playBell, playMusic, stopMusic, pauseMusic, resumeMusic, setLevel, stopAll }),
    [playBell, playMusic, stopMusic, pauseMusic, resumeMusic, setLevel, stopAll]
  );
}
