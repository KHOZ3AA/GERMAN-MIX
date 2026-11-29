import { useState, useRef, useCallback, useEffect } from 'react';

export function useGermanAudio() {
  const [voice, setVoice] = useState('el_male'); // 'el_male' | 'el_female' | 'florian' | 'seraphina' | 'g31_male' | 'g31_female'
  const [speed, setSpeed] = useState(1.0); // 1.0 | 0.75
  const [playingId, setPlayingId] = useState(null);
  const [shadowingState, setShadowingState] = useState({
    active: false,
    phase: 'idle', // 'playing' | 'repeat' | 'idle'
    currentIndex: 0,
    total: 0,
  });

  // Voice recorder state for "سجّل وقارن نطقك"
  const [recordingId, setRecordingId] = useState(null);
  const [recordedAudios, setRecordedAudios] = useState({}); // { [phraseId]: objectUrl }
  const [playingRecordingId, setPlayingRecordingId] = useState(null);

  const audioRef = useRef(null);
  const shadowCancelRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const stopAudio = useCallback(() => {
    shadowCancelRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setPlayingId(null);
    setPlayingRecordingId(null);
    setShadowingState({ active: false, phase: 'idle', currentIndex: 0, total: 0 });
  }, []);

  const playPhrase = useCallback(
    (phrase, customSpeed = null, customVoice = null) => {
      return new Promise((resolve) => {
        if (!phrase) {
          resolve();
          return;
        }
        const activeVoice = customVoice || voice;
        const activeSpeed = customSpeed ?? speed;

        if (audioRef.current) {
          audioRef.current.pause();
        }

        const ext = activeVoice.startsWith('chirp3_') || activeVoice.startsWith('g31_') ? 'wav' : 'mp3';
        const audio = new Audio(`/audio/${activeVoice}/${phrase.id}.${ext}`);
        audio.playbackRate = activeSpeed;
        audioRef.current = audio;
        setPlayingId(phrase.id);

        audio.onended = () => {
          setPlayingId((prev) => (prev === phrase.id ? null : prev));
          resolve();
        };

        audio.onerror = () => {
          // If Chirp 3 HD sample isn't generated for this phrase yet, fall back to Florian/Seraphina HD (never robotic browser voice)
          if (activeVoice.startsWith('chirp3_') || activeVoice.startsWith('g31_') || activeVoice.startsWith('el_')) {
            const fallbackVoice = activeVoice.endsWith('_female') ? 'seraphina' : 'florian';
            const fbAudio = new Audio(`/audio/${fallbackVoice}/${phrase.id}.mp3`);
            fbAudio.playbackRate = activeSpeed;
            audioRef.current = fbAudio;
            fbAudio.onended = () => {
              setPlayingId((prev) => (prev === phrase.id ? null : prev));
              resolve();
            };
            fbAudio.onerror = () => {
              setPlayingId(null);
              resolve();
            };
            fbAudio.play().catch(() => {
              setPlayingId(null);
              resolve();
            });
            return;
          }
          setPlayingId(null);
          resolve();
        };

        audio.play().catch(() => {
          setPlayingId(null);
          resolve();
        });
      });
    },
    [voice, speed]
  );

  const startShadowing = useCallback(
    async (phrases) => {
      if (!phrases || phrases.length === 0) return;
      stopAudio();
      shadowCancelRef.current = false;

      for (let i = 0; i < phrases.length; i++) {
        if (shadowCancelRef.current) break;
        const phrase = phrases[i];

        setShadowingState({
          active: true,
          phase: 'playing',
          currentIndex: i,
          total: phrases.length,
        });

        await playPhrase(phrase);
        if (shadowCancelRef.current) break;

        // Pause for user to repeat out loud (Shadowing)
        setShadowingState({
          active: true,
          phase: 'repeat',
          currentIndex: i,
          total: phrases.length,
        });

        const pauseMs = Math.min(3200, Math.max(1600, phrase.de.length * 55));
        await new Promise((r) => setTimeout(r, pauseMs));
      }

      if (!shadowCancelRef.current) {
        setShadowingState({ active: false, phase: 'idle', currentIndex: 0, total: 0 });
      }
    },
    [playPhrase, stopAudio]
  );

  const toggleRecording = useCallback(
    async (phraseId) => {
      if (recordingId === phraseId && mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
        setRecordingId(null);
        return;
      }

      try {
        stopAudio();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        chunksRef.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };

        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          setRecordedAudios((prev) => ({ ...prev, [phraseId]: url }));
          stream.getTracks().forEach((t) => t.stop());
        };

        mediaRecorderRef.current = recorder;
        recorder.start();
        setRecordingId(phraseId);
      } catch {
        alert('يرجى السماح بالوصول إلى الميكروفون لتسجيل نطقك ومقارنته بالأكسنت الألماني.');
      }
    },
    [recordingId, stopAudio]
  );

  const playRecording = useCallback(
    (phraseId) => {
      const url = recordedAudios[phraseId];
      if (!url) return;
      stopAudio();
      const audio = new Audio(url);
      audioRef.current = audio;
      setPlayingRecordingId(phraseId);
      audio.onended = () => setPlayingRecordingId(null);
      audio.onerror = () => setPlayingRecordingId(null);
      audio.play().catch(() => setPlayingRecordingId(null));
    },
    [recordedAudios, stopAudio]
  );

  useEffect(() => {
    return () => {
      shadowCancelRef.current = true;
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  return {
    voice,
    setVoice,
    speed,
    setSpeed,
    playingId,
    playPhrase,
    stopAudio,
    shadowingState,
    startShadowing,
    recordingId,
    recordedAudios,
    playingRecordingId,
    toggleRecording,
    playRecording,
  };
}
