import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { SCHOOL_IMAGES } from '../data/defaults';
import { SafeImage } from './SafeImage';
import { triggerWelcomeSound } from '../utils/welcomeAudio';

interface WelcomeSplashProps {
  logoUrl?: string;
  schoolName?: string;
  onFinish: () => void;
}

export function WelcomeSplash({
  logoUrl,
  schoolName = 'London Kids Preschool, Lohegaon',
  onFinish,
}: WelcomeSplashProps) {
  const [exiting, setExiting] = useState(false);
  const startedRef = useRef(false);
  const interactedRef = useRef(false);

  useEffect(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      // Automatically announce welcome on entry without creating an AudioContext before a user gesture.
      triggerWelcomeSound(undefined, { allowChime: false });
    }

    // If the browser held audio until first tap/key, play the soft chime + voice greeting automatically.
    const handleFirstInteraction = () => {
      if (interactedRef.current) return;
      interactedRef.current = true;
      triggerWelcomeSound(undefined, { allowChime: true });
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { once: true, passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });

    const autoTimer = window.setTimeout(() => {
      setExiting(true);
      window.setTimeout(() => onFinish(), 340);
    }, 3400);

    return () => {
      window.clearTimeout(autoTimer);
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to London Kids Preschool, Lohegaon"
      className={`fixed inset-0 z-[100] flex items-center justify-center p-5 bg-navy-school transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top pastel rainbow school ribbon */}
      <div className="fixed top-0 inset-x-0 h-1.5 grid grid-cols-5" aria-hidden="true">
        <div className="bg-lk-yellow" />
        <div className="bg-lk-sky" />
        <div className="bg-lk-pink" />
        <div className="bg-lk-lavender" />
        <div className="bg-lk-mint" />
      </div>

      {/* Automatic Logo & Welcome Crest Card (No Skip / No Manual Close Buttons) */}
      <div className="relative w-full max-w-sm sm:max-w-md rounded-3xl overflow-hidden bg-white border-2 border-lk-yellow/80 shadow-2xl">
        <div className="px-7 pt-9 pb-8 sm:px-9 text-center space-y-5">
          <div className="relative mx-auto w-28 h-28 sm:w-32 sm:h-32">
            <div
              className="absolute inset-0 rounded-full bg-lk-yellow/35 lk-soft-pulse"
              aria-hidden="true"
            />
            <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-lk-yellow bg-white shadow-md">
              <SafeImage
                src={logoUrl || SCHOOL_IMAGES.logo}
                alt={`${schoolName} logo`}
                eager
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-lk-saffron">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              आपका हार्दिक स्वागत है
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-school-navy leading-tight">
              Welcome to
              <span className="block text-lk-sky-deep mt-0.5">London Kids Preschool</span>
            </h1>
            <p className="font-display text-xs sm:text-sm font-bold tracking-[0.18em] uppercase text-lk-pink-deep">
              Lohegaon, Pune
            </p>
            <p className="font-baloo text-sm sm:text-base text-school-navy/75 pt-0.5">
              जहाँ खेल-खेल में सीखते हैं बच्चे!
            </p>
          </div>
        </div>

        {/* Smooth auto-progress strip along bottom of crest card */}
        <div className="h-1.5 w-full bg-lk-cream overflow-hidden" aria-hidden="true">
          <div className="h-full w-full lk-scroll-bar lk-splash-progress-bar" />
        </div>
      </div>
    </div>
  );
}
