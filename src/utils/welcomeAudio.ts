// Browser-native chime + voice greeting helper (no external API or keys required).

let currentUtterance: SpeechSynthesisUtterance | null = null;

export function playSoftWelcomeChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.close().catch(() => {});
      return;
    }
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    const start = ctx.currentTime + 0.02;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, start + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.07, start + idx * 0.11 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + idx * 0.11 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start + idx * 0.11);
      osc.stop(start + idx * 0.11 + 0.48);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

export function stopWelcomeAnnouncement(): void {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    currentUtterance = null;
  } catch {
    // Ignore
  }
}

export function speakWelcomeAnnouncement(
  message = 'Welcome to London Kids Preschool, Lohegaon',
  onEnd?: () => void,
): boolean {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      return false;
    }

    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = 'en-IN';
    utterance.rate = 0.94;
    utterance.pitch = 1.04;
    utterance.volume = 1;

    const voices = synth.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onend = () => {
      currentUtterance = null;
      onEnd?.();
    };
    utterance.onerror = () => {
      currentUtterance = null;
      onEnd?.();
    };

    currentUtterance = utterance;
    synth.speak(utterance);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function triggerWelcomeSound(
  onEnd?: () => void,
  options?: { allowChime?: boolean },
): void {
  const allowChime = options?.allowChime !== false;
  if (allowChime) {
    playSoftWelcomeChime();
  }
  window.setTimeout(() => {
    speakWelcomeAnnouncement('Welcome to London Kids Preschool, Lohegaon', onEnd);
  }, allowChime ? 260 : 80);
}
