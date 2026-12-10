import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Camera,
  ChevronRight,
  Heart,
  Mail,
  Menu,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatPersonalTokens } from '../../config/defaultConfig';
import {
  BirthdayConfig,
  HiddenMessageItem,
  MemoryItem,
  SectionId,
  StoredAudioRecord,
  StoredImageRecord,
} from '../../types/birthday';
import { launchRomanticConfetti } from '../../utils/confetti';
import {
  BlueBgmPlayer,
  isSfxMuted,
  playCandleBlowSound,
  playCandleLightSound,
  playCardFlipSound,
  playEnvelopeOpenSound,
  playGiftUnwrapSound,
  playModalNoteSound,
  playSparkleChimeSound,
  setSfxMuted,
} from '../../utils/soundEngine';
import {
  extractYouTubeVideoId,
  loadYouTubeIframeApi,
  YouTubePlayerInstance,
} from '../../utils/youtubePlayer';
import { getDesignStyleVars } from '../../utils/themeUtils';
import { DecorativeIcon } from '../illustrations/DecorativeIcon';
import {
  BalloonSprigSvg,
  BirthdayCakeSvg,
  BotanicalDividerSvg,
  GiftBoxSvg,
  WaxSealedEnvelopeSvg,
} from '../illustrations/RomanticIllustrations';
import { BalloonBurstSection } from './BalloonBurstSection';
import { FloatingHeartsBackdrop } from './FloatingHeartsBackdrop';
import { LightboxModal } from './LightboxModal';

interface BirthdayExperienceProps {
  config: BirthdayConfig;
  imagesMap: Record<string, StoredImageRecord>;
  audioRecord?: StoredAudioRecord | null;
  isPreview?: boolean;
  forceRevealed?: boolean;
  onSecretEditorTrigger?: () => void;
}

const POLAROID_ROTATIONS = [-2, 1.5, -1.2, 2, -1.5, 1];

export const BirthdayExperience: React.FC<BirthdayExperienceProps> = ({
  config,
  imagesMap,
  audioRecord = null,
  isPreview = false,
  forceRevealed = false,
  onSecretEditorTrigger,
}) => {
  const { personal, design, sections } = config;
  const herName = personal.herName || 'My Love';
  const myName = personal.myName || 'Yours Always';

  const enabledSections = useMemo(
    () => sections.filter((s) => s.enabled),
    [sections]
  );

  const hasInvitation = enabledSections.some((s) => s.id === 'invitation');
  const [surpriseOpened, setSurpriseOpened] = useState<boolean>(
    forceRevealed || !hasInvitation
  );
  const [envelopeAnimating, setEnvelopeAnimating] = useState(false);

  // Interactive section states
  const [flippedReasons, setFlippedReasons] = useState<Record<string, boolean>>({});
  const [giftOpened, setGiftOpened] = useState(false);
  const [giftIndex, setGiftIndex] = useState(0);
  const [activeHiddenNote, setActiveHiddenNote] = useState<HiddenMessageItem | null>(
    null
  );
  const [candlesLit, setCandlesLit] = useState(true);
  const [showCandleSmoke, setShowCandleSmoke] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Background Music & SFX state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const bluePlayerRef = useRef<BlueBgmPlayer | null>(null);
  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YouTubePlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const userPausedRef = useRef(false);
  const isPlayingBgmRef = useRef(false);
  const [isPlayingBgm, setIsPlayingBgm] = useState(false);
  const [sfxMutedState, setSfxMutedState] = useState(() => isSfxMuted());

  const youtubeVideoId =
    config.bgm?.enabled && config.bgm.sourceType === 'youtube'
      ? config.bgm.youtubeId || extractYouTubeVideoId(config.bgm.youtubeUrl ?? '')
      : null;
  const isBuiltinBgm = Boolean(
    config.bgm?.enabled && config.bgm.sourceType === 'builtin'
  );
  const bgmSrc =
    config.bgm?.enabled && config.bgm.sourceType === 'idb'
      ? audioRecord?.dataUrl
      : config.bgm?.enabled && config.bgm.sourceType === 'url'
      ? config.bgm.audioUrl
      : undefined;
  const hasAnyBgm = Boolean(youtubeVideoId) || isBuiltinBgm || Boolean(bgmSrc);
  const resolvedVolume = Math.min(1, Math.max(0.05, config.bgm?.volume ?? 0.6));
  const shouldAutoStart = Boolean(!isPreview && hasAnyBgm && config.bgm?.playOnOpen);

  useEffect(() => {
    isPlayingBgmRef.current = isPlayingBgm;
  }, [isPlayingBgm]);

  useEffect(() => {
    if (!bluePlayerRef.current) {
      bluePlayerRef.current = new BlueBgmPlayer();
    }
    return () => {
      bluePlayerRef.current?.stop();
    };
  }, []);

  // Initialize & manage hidden YouTube IFrame Player when sourceType === 'youtube'
  useEffect(() => {
    if (!youtubeVideoId) {
      ytReadyRef.current = false;
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      ytPlayerRef.current = null;
      return;
    }

    let cancelled = false;
    userPausedRef.current = false;

    void loadYouTubeIframeApi().then((YT) => {
      if (cancelled || !YT?.Player || !ytHostRef.current) return;

      ytHostRef.current.innerHTML = '';
      const mountNode = document.createElement('div');
      ytHostRef.current.appendChild(mountNode);

      const player = new YT.Player(mountNode, {
        videoId: youtubeVideoId,
        width: 200,
        height: 200,
        playerVars: {
          autoplay: shouldAutoStart ? 1 : 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          loop: config.bgm?.loop !== false ? 1 : 0,
          playlist: youtubeVideoId,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            ytReadyRef.current = true;
            event.target.setVolume(Math.round(resolvedVolume * 100));
            if (shouldAutoStart && !userPausedRef.current) {
              try {
                event.target.unMute();
                event.target.playVideo();
              } catch {
                // Browser autoplay policy may wait for first user gesture
              }
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
            if (event.data === 1) {
              setIsPlayingBgm(true);
            } else if (event.data === 2) {
              setIsPlayingBgm(false);
            } else if (event.data === 0) {
              if (config.bgm?.loop !== false) {
                event.target.seekTo(0, true);
                event.target.playVideo();
              } else {
                setIsPlayingBgm(false);
              }
            }
          },
        },
      });

      ytPlayerRef.current = player;
    });

    return () => {
      cancelled = true;
      ytReadyRef.current = false;
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      ytPlayerRef.current = null;
      if (ytHostRef.current) {
        ytHostRef.current.innerHTML = '';
      }
    };
  }, [youtubeVideoId, shouldAutoStart, config.bgm?.loop]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = resolvedVolume;
    }
    bluePlayerRef.current?.setVolume(resolvedVolume);
    bluePlayerRef.current?.setLoop(config.bgm?.loop ?? true);
    if (ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.setVolume(Math.round(resolvedVolume * 100));
      } catch {
        // Ignore volume errors
      }
    }
  }, [resolvedVolume, bgmSrc, config.bgm?.loop]);

  useEffect(() => {
    if (!isBuiltinBgm) {
      bluePlayerRef.current?.stop();
    }
    if (!hasAnyBgm) {
      setIsPlayingBgm(false);
    }
  }, [isBuiltinBgm, hasAnyBgm]);

  const startBgmIfReady = () => {
    if (!hasAnyBgm) return;
    userPausedRef.current = false;

    if (youtubeVideoId && ytPlayerRef.current && ytReadyRef.current) {
      try {
        const state = ytPlayerRef.current.getPlayerState();
        if (state !== 1 && state !== 3) {
          ytPlayerRef.current.unMute();
          ytPlayerRef.current.setVolume(Math.round(resolvedVolume * 100));
          ytPlayerRef.current.playVideo();
        }
      } catch {
        // Ignore playback errors
      }
      return;
    }

    if (isBuiltinBgm) {
      if (!bluePlayerRef.current) {
        bluePlayerRef.current = new BlueBgmPlayer();
      }
      const started = bluePlayerRef.current.start({
        volume: resolvedVolume,
        loop: config.bgm?.loop ?? true,
        onEnded: () => setIsPlayingBgm(false),
      });
      setIsPlayingBgm(started);
      return;
    }

    if (audioRef.current) {
      audioRef.current.volume = resolvedVolume;
      audioRef.current
        .play()
        .then(() => setIsPlayingBgm(true))
        .catch(() => setIsPlayingBgm(false));
    }
  };

  // Attempt immediate auto-start on mount + unlock cleanly on first visitor interaction if browser blocks unmuted autoplay
  useEffect(() => {
    if (!shouldAutoStart) return;

    if (!youtubeVideoId) {
      startBgmIfReady();
    }

    const handleFirstGesture = () => {
      if (userPausedRef.current || isPlayingBgmRef.current) return;
      startBgmIfReady();
    };

    window.addEventListener('pointerdown', handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleFirstGesture, { capture: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture, { capture: true });
      window.removeEventListener('touchstart', handleFirstGesture, { capture: true });
      window.removeEventListener('keydown', handleFirstGesture, { capture: true });
    };
  }, [shouldAutoStart, youtubeVideoId, isBuiltinBgm, bgmSrc]);

  const toggleBgm = () => {
    if (!hasAnyBgm) return;

    if (youtubeVideoId && ytPlayerRef.current && ytReadyRef.current) {
      try {
        const state = ytPlayerRef.current.getPlayerState();
        if (state === 1) {
          userPausedRef.current = true;
          ytPlayerRef.current.pauseVideo();
          setIsPlayingBgm(false);
        } else {
          userPausedRef.current = false;
          ytPlayerRef.current.unMute();
          ytPlayerRef.current.setVolume(Math.round(resolvedVolume * 100));
          ytPlayerRef.current.playVideo();
          setIsPlayingBgm(true);
        }
      } catch {
        // Ignore toggle errors
      }
      return;
    }

    if (isBuiltinBgm) {
      const player = bluePlayerRef.current;
      if (!player) return;
      if (player.isPlaying()) {
        userPausedRef.current = true;
        player.stop();
        setIsPlayingBgm(false);
      } else {
        startBgmIfReady();
      }
      return;
    }

    const el = audioRef.current;
    if (!el || !bgmSrc) return;
    if (el.paused) {
      userPausedRef.current = false;
      el.play()
        .then(() => setIsPlayingBgm(true))
        .catch(() => setIsPlayingBgm(false));
    } else {
      userPausedRef.current = true;
      el.pause();
      setIsPlayingBgm(false);
    }
  };

  const handleToggleSfx = () => {
    const next = !sfxMutedState;
    setSfxMuted(next);
    setSfxMutedState(next);
  };

  // Secret tap counter on footer heart (5 taps within 3s opens private editor)
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (forceRevealed || !hasInvitation) {
      setSurpriseOpened(true);
    }
  }, [forceRevealed, hasInvitation]);

  const handleFooterHeartClick = () => {
    if (!onSecretEditorTrigger || isPreview) return;
    tapCountRef.current += 1;
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onSecretEditorTrigger();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 3000);
  };

  const scrollToSection = (id: SectionId) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(`birthday-section-${id}`);
    if (el) {
      el.scrollIntoView({
        behavior: design.animationIntensity === 'reduced' ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const handleOpenSurprise = () => {
    playEnvelopeOpenSound();
    setEnvelopeAnimating(true);
    launchRomanticConfetti(
      [design.pinkBaby, design.pinkRose, design.pinkDusty, design.pinkDark, '#FFFFFF'],
      70
    );
    if (hasAnyBgm && config.bgm?.playOnOpen) {
      startBgmIfReady();
    }
    window.setTimeout(() => {
      setSurpriseOpened(true);
      setEnvelopeAnimating(false);
      const nextSec = enabledSections.find((s) => s.id !== 'invitation');
      if (nextSec) {
        window.setTimeout(() => scrollToSection(nextSec.id), 120);
      }
    }, 620);
  };

  const handleBlowCandles = () => {
    if (!candlesLit) return;
    playCandleBlowSound();
    setCandlesLit(false);
    setShowCandleSmoke(true);
    launchRomanticConfetti(
      [design.pinkBaby, design.pinkRose, design.pinkDark, '#FDE68A', '#FFFFFF'],
      85
    );
    window.setTimeout(() => setShowCandleSmoke(false), 1800);
  };

  const handleRelightCandles = () => {
    playCandleLightSound();
    setCandlesLit(true);
    setShowCandleSmoke(false);
  };

  const handleOpenGift = () => {
    playGiftUnwrapSound();
    if (!giftOpened) {
      setGiftOpened(true);
      launchRomanticConfetti(
        [design.pinkBaby, design.pinkRose, design.pinkDark, '#FFFFFF'],
        45
      );
    } else if (config.gift.messages.length > 1) {
      setGiftIndex((prev) => (prev + 1) % config.gift.messages.length);
      launchRomanticConfetti([design.pinkBaby, design.pinkRose, '#FFFFFF'], 24);
    }
  };

  const resolveMemorySrc = (memory: MemoryItem): string | undefined => {
    if (memory.imageType === 'idb' && memory.imageId) {
      return imagesMap[memory.imageId]?.dataUrl;
    }
    return memory.imageUrl;
  };

  const themeVars = getDesignStyleVars(design);
  const reducedMotion = design.animationIntensity === 'reduced';
  const navSections = enabledSections.filter((s) => s.id !== 'invitation');

  const sectionHeading = (id: SectionId, fallback: string) => {
    const found = sections.find((s) => s.id === id);
    const raw = found?.customHeading?.trim() ? found.customHeading : fallback;
    return formatPersonalTokens(raw, herName, myName);
  };

  return (
    <div
      style={themeVars}
      className={`min-h-screen relative selection:bg-[var(--pink-baby)] selection:text-[var(--text-main)] ${
        reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      <div
        className="min-h-screen font-body"
        style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
      >
        {!isPreview && <FloatingHeartsBackdrop intensity={design.animationIntensity} />}

        {/* Section 1: The Surprise Invitation */}
        {hasInvitation && !surpriseOpened && (
          <section
            id="birthday-section-invitation"
            className="relative z-10 min-h-screen flex flex-col items-center justify-center px-5 py-14 text-center"
            style={{
              background: `radial-gradient(circle at 50% 35%, var(--pink-blush) 0%, var(--bg-main) 72%)`,
            }}
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="max-w-xl w-full mx-auto flex flex-col items-center"
            >
              <div className="animate-envelope-float mb-6">
                <WaxSealedEnvelopeSvg
                  isOpen={envelopeAnimating}
                  className="w-56 h-44 sm:w-64 sm:h-48"
                />
              </div>

              <h1
                className="font-heading text-3xl sm:text-5xl font-semibold tracking-tight text-balance mb-4"
                style={{ color: 'var(--text-main)' }}
              >
                {formatPersonalTokens(personal.openingGreeting, herName, myName)}
              </h1>

              <p
                className="text-base sm:text-lg max-w-md mb-8 leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {formatPersonalTokens(personal.openingSubtitle, herName, myName)}
              </p>

              <button
                type="button"
                onClick={handleOpenSurprise}
                className="min-h-[48px] px-8 py-3.5 rounded-full font-medium text-base text-white shadow-md transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: 'var(--pink-dark)',
                  outlineColor: 'var(--pink-dark)',
                }}
              >
                {formatPersonalTokens(personal.openingButtonText, herName, myName)}
              </button>
            </motion.div>
          </section>
        )}

        {/* Revealed Birthday Experience */}
        {surpriseOpened && (
          <>
            {/* Compact Sticky Header (Three-zone contract, <= 15% mobile height) */}
            {navSections.length > 0 && (
              <header
                className="sticky top-0 z-30 backdrop-blur-md border-b"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--bg-main) 88%, white)',
                  borderColor: 'var(--pink-baby)',
                }}
              >
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
                  <button
                    type="button"
                    onClick={() => scrollToSection(navSections[0].id)}
                    className="font-heading text-lg font-semibold whitespace-nowrap shrink-0 truncate max-w-[190px] sm:max-w-xs text-left cursor-pointer"
                    style={{ color: 'var(--text-main)' }}
                  >
                    For {herName} ♡
                  </button>

                  <nav
                    aria-label="Birthday sections"
                    className="hidden lg:flex items-center gap-6 text-sm font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {navSections.slice(0, 5).map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => scrollToSection(sec.id)}
                        className="hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        style={{ color: 'var(--text-main)' }}
                      >
                        {sec.navLabel}
                      </button>
                    ))}
                  </nav>

                  <div className="flex items-center gap-2 shrink-0">
                    {navSections.some((s) => s.id === 'finalLetter') ? (
                      <button
                        type="button"
                        onClick={() => scrollToSection('finalLetter')}
                        className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium text-white transition-transform hover:scale-[1.02] whitespace-nowrap shrink-0 cursor-pointer"
                        style={{ backgroundColor: 'var(--pink-dark)' }}
                      >
                        <Heart size={13} aria-hidden="true" />
                        <span>Read Letter</span>
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen((v) => !v)}
                      aria-label="Open section navigation"
                      aria-expanded={mobileMenuOpen}
                      className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full cursor-pointer"
                      style={{ color: 'var(--text-main)' }}
                    >
                      {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                  </div>
                </div>

                {mobileMenuOpen && (
                  <div
                    className="lg:hidden border-t px-4 py-3 flex flex-wrap gap-2"
                    style={{
                      backgroundColor: 'var(--card-bg)',
                      borderColor: 'var(--pink-blush)',
                    }}
                  >
                    {navSections.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => scrollToSection(sec.id)}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer"
                        style={{
                          backgroundColor: 'var(--pink-blush)',
                          color: 'var(--text-main)',
                        }}
                      >
                        {sec.navLabel}
                      </button>
                    ))}
                  </div>
                )}
              </header>
            )}

            <main className="relative z-10">
              {enabledSections.map((sec, idx) => {
                if (sec.id === 'invitation') return null;

                switch (sec.id) {
                  case 'reveal': {
                    const nextSection = enabledSections
                      .slice(idx + 1)
                      .find((s) => s.id !== 'invitation');
                    return (
                      <section
                        key={sec.id}
                        id="birthday-section-reveal"
                        className="relative py-16 sm:py-24 px-5 overflow-hidden"
                        style={{
                          background: `linear-gradient(180deg, var(--pink-blush) 0%, var(--bg-main) 100%)`,
                        }}
                      >
                        <div className="max-w-4xl mx-auto text-center">
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.65 }}
                          >
                            <div className="flex items-center justify-center gap-3 sm:gap-8 mb-6">
                              <BalloonSprigSvg className="w-14 h-24 sm:w-20 sm:h-32 animate-float-gentle" />
                              <BirthdayCakeSvg
                                candlesLit={true}
                                className="w-40 h-40 sm:w-52 sm:h-52"
                              />
                              <BalloonSprigSvg className="w-14 h-24 sm:w-20 sm:h-32 animate-float-gentle" />
                            </div>

                            {personal.birthdayDate && (
                              <p
                                className="text-xs sm:text-sm font-medium tracking-widest uppercase mb-3"
                                style={{ color: 'var(--pink-dark)' }}
                              >
                                {personal.birthdayDate}
                              </p>
                            )}

                            <h1
                              className="font-heading text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-balance mb-5"
                              style={{ color: 'var(--text-main)' }}
                            >
                              {formatPersonalTokens(
                                personal.birthdayHeadline,
                                herName,
                                myName
                              )}
                            </h1>

                            <p
                              className="text-base sm:text-xl max-w-2xl mx-auto leading-relaxed mb-9"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {formatPersonalTokens(
                                personal.birthdaySubtitle,
                                herName,
                                myName
                              )}
                            </p>

                            <div className="flex flex-wrap items-center justify-center gap-4">
                              <button
                                type="button"
                                onClick={() => {
                                  playSparkleChimeSound();
                                  launchRomanticConfetti(
                                    [
                                      design.pinkBaby,
                                      design.pinkRose,
                                      design.pinkDark,
                                      '#FFFFFF',
                                    ],
                                    55
                                  );
                                  if (nextSection) scrollToSection(nextSection.id);
                                }}
                                className="min-h-[48px] px-7 py-3.5 rounded-full text-sm sm:text-base font-medium text-white shadow-md transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                                style={{ backgroundColor: 'var(--pink-dark)' }}
                              >
                                {formatPersonalTokens(
                                  personal.birthdayButtonText,
                                  herName,
                                  myName
                                )}
                              </button>
                            </div>
                          </motion.div>
                        </div>
                      </section>
                    );
                  }

                  case 'throughMyEyes': {
                    const paragraphs = formatPersonalTokens(
                      config.throughMyEyes.paragraphs,
                      herName,
                      myName
                    )
                      .split(/\n\s*\n/)
                      .map((p) => p.trim())
                      .filter(Boolean);

                    return (
                      <section
                        key={sec.id}
                        id="birthday-section-throughMyEyes"
                        className="py-16 sm:py-24 px-5"
                      >
                        <div className="max-w-3xl mx-auto">
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.6 }}
                            className="p-7 sm:p-12 shadow-sm border"
                            style={{
                              backgroundColor: 'var(--card-bg)',
                              borderColor: 'var(--pink-baby)',
                              borderRadius: 'var(--radius-card)',
                            }}
                          >
                            <div className="text-center mb-8">
                              <BotanicalDividerSvg className="w-44 h-7 mx-auto mb-5" />
                              <h2
                                className="font-heading text-2xl sm:text-4xl font-semibold text-balance"
                                style={{ color: 'var(--text-main)' }}
                              >
                                {sectionHeading(
                                  'throughMyEyes',
                                  config.throughMyEyes.heading
                                )}
                              </h2>
                            </div>

                            <div className="space-y-5 text-base sm:text-lg leading-[1.8]">
                              {paragraphs.map((para, pIdx) => (
                                <motion.p
                                  key={pIdx}
                                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                                  whileInView={{ opacity: 1, y: 0 }}
                                  viewport={{ once: true }}
                                  transition={{
                                    duration: 0.5,
                                    delay: reducedMotion ? 0 : pIdx * 0.12,
                                  }}
                                  className="whitespace-pre-line"
                                  style={{ color: 'var(--text-main)' }}
                                >
                                  {para}
                                </motion.p>
                              ))}
                            </div>

                            {config.throughMyEyes.highlightQuote.trim() && (
                              <div
                                className="mt-8 pt-6 border-t text-center"
                                style={{ borderColor: 'var(--pink-blush)' }}
                              >
                                <p
                                  className="font-heading italic text-xl sm:text-2xl"
                                  style={{ color: 'var(--pink-dark)' }}
                                >
                                  “
                                  {formatPersonalTokens(
                                    config.throughMyEyes.highlightQuote,
                                    herName,
                                    myName
                                  )}
                                  ”
                                </p>
                              </div>
                            )}
                          </motion.div>
                        </div>
                      </section>
                    );
                  }

                  case 'balloons': {
                    const nextSection = enabledSections
                      .slice(idx + 1)
                      .find((s) => s.id !== 'invitation');
                    return (
                      <BalloonBurstSection
                        key={sec.id}
                        heading={sectionHeading(
                          'balloons',
                          config.balloonsHeading ||
                            "Burst the balloons to reveal all the nicknames I've given you!"
                        )}
                        nicknames={config.nicknames}
                        design={design}
                        onContinueToNext={() => {
                          if (nextSection) scrollToSection(nextSection.id);
                        }}
                      />
                    );
                  }

                  case 'memories': {
                    return (
                      <section
                        key={sec.id}
                        id="birthday-section-memories"
                        className="py-16 sm:py-24 px-5"
                        style={{
                          backgroundColor:
                            'color-mix(in srgb, var(--pink-blush) 45%, var(--bg-main))',
                        }}
                      >
                        <div className="max-w-6xl mx-auto">
                          <div className="text-center max-w-2xl mx-auto mb-12">
                            <BotanicalDividerSvg className="w-44 h-7 mx-auto mb-4" />
                            <h2
                              className="font-heading text-2xl sm:text-4xl font-semibold text-balance mb-3"
                              style={{ color: 'var(--text-main)' }}
                            >
                              {sectionHeading('memories', 'Our Little Memories')}
                            </h2>
                            <p
                              className="text-sm sm:text-base"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              Tap any polaroid to view it up close.
                            </p>
                          </div>

                          {config.memories.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
                              {config.memories.map((mem, mIdx) => {
                                const src = resolveMemorySrc(mem);
                                const isBroken = !src || failedImages[mem.id];
                                const tilt =
                                  mem.rotation ??
                                  POLAROID_ROTATIONS[mIdx % POLAROID_ROTATIONS.length];

                                return (
                                  <motion.button
                                    key={mem.id}
                                    type="button"
                                    onClick={() => {
                                      if (!isBroken) {
                                        playModalNoteSound();
                                        setLightboxIdx(mIdx);
                                      }
                                    }}
                                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.45 }}
                                    whileHover={
                                      reducedMotion
                                        ? undefined
                                        : { y: -4, rotate: 0, scale: 1.01 }
                                    }
                                    style={{
                                      transform: `rotate(${tilt}deg)`,
                                      backgroundColor: 'var(--card-bg)',
                                      borderColor: 'var(--pink-baby)',
                                    }}
                                    className="group relative w-full text-left p-3.5 pb-5 rounded-xl border shadow-md transition-shadow hover:shadow-xl cursor-pointer focus-visible:outline-2"
                                  >
                                    {/* Decorative Washi Tape */}
                                    <span
                                      aria-hidden="true"
                                      className="washi-tape absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 rounded-sm -rotate-1"
                                    />

                                    <div
                                      className="relative aspect-[4/3] w-full overflow-hidden rounded-lg"
                                      style={{ backgroundColor: 'var(--pink-blush)' }}
                                    >
                                      {!isBroken ? (
                                        <img
                                          src={src}
                                          alt={mem.caption || 'Memory photograph'}
                                          loading="lazy"
                                          referrerPolicy="no-referrer"
                                          onError={() =>
                                            setFailedImages((prev) => ({
                                              ...prev,
                                              [mem.id]: true,
                                            }))
                                          }
                                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                        />
                                      ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                                          <Camera
                                            size={28}
                                            style={{ color: 'var(--pink-dusty)' }}
                                          />
                                          <span
                                            className="mt-2 text-xs"
                                            style={{ color: 'var(--text-secondary)' }}
                                          >
                                            Photograph unavailable
                                          </span>
                                        </div>
                                      )}

                                      {mem.sticker !== 'none' && (
                                        <span
                                          className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm"
                                          style={{ color: 'var(--pink-dark)' }}
                                          aria-hidden="true"
                                        >
                                          <DecorativeIcon name={mem.sticker} size={15} />
                                        </span>
                                      )}
                                    </div>

                                    <div className="mt-4 px-1">
                                      <p
                                        className="font-heading text-lg leading-snug"
                                        style={{ color: 'var(--text-main)' }}
                                      >
                                        {formatPersonalTokens(
                                          mem.caption || 'A favorite moment',
                                          herName,
                                          myName
                                        )}
                                      </p>
                                      {mem.date && (
                                        <p
                                          className="mt-1 text-xs"
                                          style={{ color: 'var(--text-secondary)' }}
                                        >
                                          {mem.date}
                                        </p>
                                      )}
                                    </div>
                                  </motion.button>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-7">
                              {[
                                'Our first snapshot goes here ♡',
                                'A cozy memory waiting to be framed',
                                'Upload your favorite photos in the private editor',
                              ].map((placeholderText, idx2) => (
                                <div
                                  key={idx2}
                                  className="relative p-4 pb-6 rounded-xl border shadow-sm"
                                  style={{
                                    backgroundColor: 'var(--card-bg)',
                                    borderColor: 'var(--pink-baby)',
                                    transform: `rotate(${POLAROID_ROTATIONS[idx2]}deg)`,
                                  }}
                                >
                                  <span
                                    aria-hidden="true"
                                    className="washi-tape absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 rounded-sm"
                                  />
                                  <div
                                    className="aspect-[4/3] rounded-lg flex flex-col items-center justify-center p-4 text-center border border-dashed"
                                    style={{
                                      backgroundColor: 'var(--bg-main)',
                                      borderColor: 'var(--pink-rose)',
                                    }}
                                  >
                                    <Camera
                                      size={28}
                                      style={{ color: 'var(--pink-dusty)' }}
                                      aria-hidden="true"
                                    />
                                    <span
                                      className="mt-2 text-xs font-medium"
                                      style={{ color: 'var(--text-secondary)' }}
                                    >
                                      Scrapbook Frame
                                    </span>
                                  </div>
                                  <p
                                    className="mt-4 font-heading text-base text-center"
                                    style={{ color: 'var(--text-main)' }}
                                  >
                                    {placeholderText}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </section>
                    );
                  }

                  case 'reasons': {
                    const allFlipped =
                      config.reasons.length > 0 &&
                      config.reasons.every((r) => flippedReasons[r.id]);

                    return (
                      <section
                        key={sec.id}
                        id="birthday-section-reasons"
                        className="py-16 sm:py-24 px-5"
                      >
                        <div className="max-w-5xl mx-auto">
                          <div className="text-center max-w-2xl mx-auto mb-10">
                            <BotanicalDividerSvg className="w-44 h-7 mx-auto mb-4" />
                            <h2
                              className="font-heading text-2xl sm:text-4xl font-semibold text-balance mb-3"
                              style={{ color: 'var(--text-main)' }}
                            >
                              {sectionHeading(
                                'reasons',
                                'A Few Things I Absolutely Adore About You ♡'
                              )}
                            </h2>
                            <p
                              className="text-sm sm:text-base mb-5"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              Tap any card to reveal a little note inside.
                            </p>
                            {config.reasons.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  playCardFlipSound(!allFlipped);
                                  const nextState: Record<string, boolean> = {};
                                  for (const r of config.reasons) {
                                    nextState[r.id] = !allFlipped;
                                  }
                                  setFlippedReasons(nextState);
                                }}
                                className="min-h-[40px] px-4 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap"
                                style={{
                                  borderColor: 'var(--pink-rose)',
                                  color: 'var(--pink-dark)',
                                  backgroundColor: 'var(--card-bg)',
                                }}
                              >
                                {allFlipped ? 'Hide All Notes' : 'Reveal All Notes'}
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {config.reasons.map((reason, rIdx) => {
                              const isFlipped = !!flippedReasons[reason.id];
                              return (
                                <button
                                  key={reason.id}
                                  type="button"
                                  onClick={() => {
                                    playCardFlipSound(!isFlipped);
                                    setFlippedReasons((prev) => ({
                                      ...prev,
                                      [reason.id]: !prev[reason.id],
                                    }));
                                  }}
                                  aria-expanded={isFlipped}
                                  className="perspective-1000 w-full min-h-[220px] text-left cursor-pointer focus-visible:outline-2 rounded-[var(--radius-card)]"
                                >
                                  <div
                                    className={`relative w-full h-full min-h-[220px] preserve-3d transition-transform duration-500 ${
                                      isFlipped ? 'rotate-y-180' : ''
                                    }`}
                                  >
                                    {/* Front Face */}
                                    <div
                                      className="backface-hidden absolute inset-0 p-6 flex flex-col justify-between border shadow-sm"
                                      style={{
                                        backgroundColor: 'var(--pink-blush)',
                                        borderColor: 'var(--pink-baby)',
                                        borderRadius: 'var(--radius-card)',
                                      }}
                                    >
                                      <div className="flex items-center justify-between">
                                        <span
                                          className="text-xs font-medium tabular-nums"
                                          style={{ color: 'var(--pink-dark)' }}
                                        >
                                          0{rIdx + 1}
                                        </span>
                                        <span style={{ color: 'var(--pink-dark)' }}>
                                          <DecorativeIcon name={reason.icon} size={20} />
                                        </span>
                                      </div>

                                      <h3
                                        className="font-heading text-xl font-semibold text-balance my-3"
                                        style={{ color: 'var(--text-main)' }}
                                      >
                                        {formatPersonalTokens(reason.title, herName, myName)}
                                      </h3>

                                      <span
                                        className="text-xs font-medium inline-flex items-center gap-1"
                                        style={{ color: 'var(--text-secondary)' }}
                                      >
                                        <span>Tap to reveal</span>
                                        <ChevronRight size={14} aria-hidden="true" />
                                      </span>
                                    </div>

                                    {/* Back Face */}
                                    <div
                                      className="backface-hidden rotate-y-180 absolute inset-0 p-6 flex flex-col justify-between border shadow-sm"
                                      style={{
                                        backgroundColor: 'var(--card-bg)',
                                        borderColor: 'var(--pink-rose)',
                                        borderRadius: 'var(--radius-card)',
                                      }}
                                    >
                                      <div className="flex items-center justify-between">
                                        <span
                                          className="font-heading text-sm font-semibold truncate pr-2"
                                          style={{ color: 'var(--pink-dark)' }}
                                        >
                                          {formatPersonalTokens(reason.title, herName, myName)}
                                        </span>
                                        <span style={{ color: 'var(--pink-rose)' }}>
                                          <DecorativeIcon name={reason.icon} size={16} />
                                        </span>
                                      </div>

                                      <p
                                        className="text-sm sm:text-base leading-relaxed my-2"
                                        style={{ color: 'var(--text-main)' }}
                                      >
                                        {formatPersonalTokens(
                                          reason.description || reason.title,
                                          herName,
                                          myName
                                        )}
                                      </p>

                                      <span
                                        className="text-xs"
                                        style={{ color: 'var(--text-secondary)' }}
                                      >
                                        Tap to flip back
                                      </span>
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </section>
                    );
                  }

                  case 'gift': {
                    const activeGift =
                      config.gift.messages[giftIndex] ?? config.gift.messages[0];

                    return (
                      <section
                        key={sec.id}
                        id="birthday-section-gift"
                        className="py-16 sm:py-24 px-5"
                        style={{
                          backgroundColor:
                            'color-mix(in srgb, var(--pink-blush) 45%, var(--bg-main))',
                        }}
                      >
                        <div className="max-w-2xl mx-auto text-center">
                          <div
                            className="p-8 sm:p-12 border shadow-sm"
                            style={{
                              backgroundColor: 'var(--card-bg)',
                              borderColor: 'var(--pink-baby)',
                              borderRadius: 'var(--radius-card)',
                            }}
                          >
                            <div className="flex justify-center mb-4">
                              <GiftBoxSvg isOpen={giftOpened} className="w-44 h-44 sm:w-52 sm:h-52" />
                            </div>

                            <h2
                              className="font-heading text-2xl sm:text-3xl font-semibold text-balance mb-3"
                              style={{ color: 'var(--text-main)' }}
                            >
                              {formatPersonalTokens(config.gift.heading, herName, myName)}
                            </h2>
                            <p
                              className="text-sm sm:text-base max-w-md mx-auto mb-7"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {formatPersonalTokens(config.gift.subtext, herName, myName)}
                            </p>

                            <button
                              type="button"
                              onClick={handleOpenGift}
                              className="min-h-[48px] px-7 py-3.5 rounded-full text-sm sm:text-base font-medium text-white shadow-md transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                              style={{ backgroundColor: 'var(--pink-dark)' }}
                            >
                              {!giftOpened
                                ? formatPersonalTokens(config.gift.buttonText, herName, myName)
                                : config.gift.messages.length > 1
                                ? `Open Next Gift (${giftIndex + 1}/${config.gift.messages.length})`
                                : 'Gift Opened ♡'}
                            </button>

                            {giftOpened && activeGift && (
                              <motion.div
                                key={activeGift.id}
                                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4 }}
                                className="mt-8 p-6 rounded-2xl border text-left"
                                style={{
                                  backgroundColor: 'var(--bg-main)',
                                  borderColor: 'var(--pink-rose)',
                                }}
                              >
                                <div className="flex items-center gap-2.5 mb-2">
                                  <span style={{ color: 'var(--pink-dark)' }}>
                                    <DecorativeIcon name={activeGift.icon} size={18} />
                                  </span>
                                  <h3
                                    className="font-heading text-xl font-semibold"
                                    style={{ color: 'var(--text-main)' }}
                                  >
                                    {formatPersonalTokens(activeGift.title, herName, myName)}
                                  </h3>
                                </div>
                                <p
                                  className="text-sm sm:text-base leading-relaxed whitespace-pre-line"
                                  style={{ color: 'var(--text-main)' }}
                                >
                                  {formatPersonalTokens(activeGift.message, herName, myName)}
                                </p>
                              </motion.div>
                            )}
                          </div>
                        </div>
                      </section>
                    );
                  }

                  case 'hiddenMessages': {
                    return (
                      <section
                        key={sec.id}
                        id="birthday-section-hiddenMessages"
                        className="py-16 sm:py-24 px-5"
                      >
                        <div className="max-w-5xl mx-auto">
                          <div className="text-center max-w-2xl mx-auto mb-12">
                            <BotanicalDividerSvg className="w-44 h-7 mx-auto mb-4" />
                            <h2
                              className="font-heading text-2xl sm:text-4xl font-semibold text-balance mb-3"
                              style={{ color: 'var(--text-main)' }}
                            >
                              {sectionHeading('hiddenMessages', 'Little Messages For You')}
                            </h2>
                            <p
                              className="text-sm sm:text-base"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              Open any envelope whenever the moment calls for it.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {config.hiddenMessages.map((note) => (
                              <button
                                key={note.id}
                                type="button"
                                onClick={() => {
                                  playModalNoteSound();
                                  setActiveHiddenNote(note);
                                }}
                                className="group text-left p-6 border shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer focus-visible:outline-2"
                                style={{
                                  backgroundColor: 'var(--card-bg)',
                                  borderColor: 'var(--pink-baby)',
                                  borderRadius: 'var(--radius-card)',
                                }}
                              >
                                <div className="flex items-center justify-between mb-4">
                                  <span
                                    className="text-xs font-medium"
                                    style={{ color: 'var(--pink-dark)' }}
                                  >
                                    {note.category}
                                  </span>
                                  <span
                                    className="w-10 h-10 rounded-full flex items-center justify-center transition-colors"
                                    style={{
                                      backgroundColor: 'var(--pink-blush)',
                                      color: 'var(--pink-dark)',
                                    }}
                                  >
                                    <Mail size={18} aria-hidden="true" />
                                  </span>
                                </div>

                                <h3
                                  className="font-heading text-xl font-semibold mb-2"
                                  style={{ color: 'var(--text-main)' }}
                                >
                                  {formatPersonalTokens(note.title, herName, myName)}
                                </h3>

                                <span
                                  className="text-xs font-medium inline-flex items-center gap-1.5"
                                  style={{ color: 'var(--text-secondary)' }}
                                >
                                  <DecorativeIcon name={note.icon} size={13} />
                                  <span>Open envelope</span>
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </section>
                    );
                  }

                  case 'future': {
                    return (
                      <section
                        key={sec.id}
                        id="birthday-section-future"
                        className="py-16 sm:py-24 px-5"
                        style={{
                          backgroundColor:
                            'color-mix(in srgb, var(--pink-blush) 45%, var(--bg-main))',
                        }}
                      >
                        <div className="max-w-4xl mx-auto">
                          <div className="text-center max-w-2xl mx-auto mb-12">
                            <BotanicalDividerSvg className="w-44 h-7 mx-auto mb-4" />
                            <h2
                              className="font-heading text-2xl sm:text-4xl font-semibold text-balance mb-3"
                              style={{ color: 'var(--text-main)' }}
                            >
                              {sectionHeading('future', config.future.heading)}
                            </h2>
                            <p
                              className="text-sm sm:text-base"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {formatPersonalTokens(config.future.subtitle, herName, myName)}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {config.future.items.map((item, fIdx) => (
                              <motion.div
                                key={item.id}
                                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{
                                  duration: 0.45,
                                  delay: reducedMotion ? 0 : fIdx * 0.08,
                                }}
                                className="p-6 sm:p-7 border shadow-sm"
                                style={{
                                  backgroundColor: 'var(--card-bg)',
                                  borderColor: 'var(--pink-baby)',
                                  borderRadius: 'var(--radius-card)',
                                }}
                              >
                                <div className="flex items-center justify-between gap-3 mb-3">
                                  <div
                                    className="flex items-center gap-2 text-xs font-medium"
                                    style={{ color: 'var(--pink-dark)' }}
                                  >
                                    <span className="tabular-nums">0{fIdx + 1}</span>
                                    {item.date && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span>{item.date}</span>
                                      </>
                                    )}
                                  </div>
                                  <span style={{ color: 'var(--pink-rose)' }}>
                                    <DecorativeIcon name={item.icon} size={18} />
                                  </span>
                                </div>

                                <h3
                                  className="font-heading text-xl font-semibold mb-2"
                                  style={{ color: 'var(--text-main)' }}
                                >
                                  {formatPersonalTokens(item.title, herName, myName)}
                                </h3>
                                <p
                                  className="text-sm sm:text-base leading-relaxed"
                                  style={{ color: 'var(--text-secondary)' }}
                                >
                                  {formatPersonalTokens(item.description, herName, myName)}
                                </p>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </section>
                    );
                  }

                  case 'cake': {
                    return (
                      <section
                        key={sec.id}
                        id="birthday-section-cake"
                        className="py-16 sm:py-24 px-5"
                      >
                        <div className="max-w-2xl mx-auto text-center">
                          <h2
                            className="font-heading text-2xl sm:text-4xl font-semibold text-balance mb-3"
                            style={{ color: 'var(--text-main)' }}
                          >
                            {sectionHeading('cake', config.cake.heading)}
                          </h2>
                          <p
                            className="text-sm sm:text-base mb-6"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            Close your eyes, think of something sweet, and tap the button below.
                          </p>

                          <div className="flex justify-center mb-6">
                            <BirthdayCakeSvg
                              candlesLit={candlesLit}
                              showSmoke={showCandleSmoke}
                              className="w-64 h-64 sm:w-72 sm:h-72"
                            />
                          </div>

                          {candlesLit ? (
                            <button
                              type="button"
                              onClick={handleBlowCandles}
                              className="min-h-[48px] px-8 py-3.5 rounded-full text-sm sm:text-base font-medium text-white shadow-md transition-transform hover:scale-[1.03] active:scale-[0.98] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                              style={{ backgroundColor: 'var(--pink-dark)' }}
                            >
                              <Sparkles size={18} aria-hidden="true" />
                              <span>{config.cake.buttonText}</span>
                            </button>
                          ) : (
                            <motion.div
                              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.45 }}
                              className="space-y-6"
                            >
                              <div
                                className="p-6 sm:p-8 border shadow-sm"
                                style={{
                                  backgroundColor: 'var(--card-bg)',
                                  borderColor: 'var(--pink-rose)',
                                  borderRadius: 'var(--radius-card)',
                                }}
                              >
                                <p
                                  className="font-heading text-xl sm:text-2xl leading-relaxed"
                                  style={{ color: 'var(--text-main)' }}
                                >
                                  {formatPersonalTokens(
                                    config.cake.wishMessage,
                                    herName,
                                    myName
                                  )}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={handleRelightCandles}
                                className="min-h-[44px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium border inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                                style={{
                                  borderColor: 'var(--pink-rose)',
                                  color: 'var(--pink-dark)',
                                  backgroundColor: 'var(--card-bg)',
                                }}
                              >
                                <RotateCcw size={15} aria-hidden="true" />
                                <span>{config.cake.relightText}</span>
                              </button>
                            </motion.div>
                          )}
                        </div>
                      </section>
                    );
                  }

                  case 'finalLetter': {
                    const letterParagraphs = formatPersonalTokens(
                      config.finalLetter.body,
                      herName,
                      myName
                    )
                      .split(/\n\s*\n/)
                      .map((p) => p.trim())
                      .filter(Boolean);

                    return (
                      <section
                        key={sec.id}
                        id="birthday-section-finalLetter"
                        className="py-16 sm:py-24 px-5"
                        style={{
                          background: `linear-gradient(180deg, var(--bg-main) 0%, var(--pink-blush) 100%)`,
                        }}
                      >
                        <div className="max-w-3xl mx-auto">
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.65 }}
                            className="p-8 sm:p-14 border shadow-md"
                            style={{
                              backgroundColor: 'var(--card-bg)',
                              borderColor: 'var(--pink-rose)',
                              borderRadius: 'var(--radius-card)',
                            }}
                          >
                            <div className="text-center mb-8">
                              <BotanicalDividerSvg className="w-44 h-7 mx-auto mb-4" />
                              <h2
                                className="font-heading text-3xl sm:text-4xl font-semibold text-balance"
                                style={{ color: 'var(--text-main)' }}
                              >
                                {sectionHeading('finalLetter', config.finalLetter.heading)}
                              </h2>
                            </div>

                            <div className="space-y-5 text-base sm:text-lg leading-[1.85]">
                              {letterParagraphs.map((para, lIdx) => (
                                <p
                                  key={lIdx}
                                  className="whitespace-pre-line"
                                  style={{ color: 'var(--text-main)' }}
                                >
                                  {para}
                                </p>
                              ))}
                            </div>

                            <div
                              className="mt-10 pt-7 border-t flex flex-col sm:flex-row sm:items-end justify-between gap-4"
                              style={{ borderColor: 'var(--pink-blush)' }}
                            >
                              <div>
                                <p
                                  className="font-script text-3xl sm:text-4xl"
                                  style={{ color: 'var(--pink-dark)' }}
                                >
                                  {myName}
                                </p>
                                <p
                                  className="text-sm mt-1"
                                  style={{ color: 'var(--text-secondary)' }}
                                >
                                  {formatPersonalTokens(
                                    config.finalLetter.closing,
                                    herName,
                                    myName
                                  )}
                                </p>
                              </div>

                              <div
                                className="animate-heart-beat inline-flex items-center justify-center w-11 h-11 rounded-full self-start sm:self-auto"
                                style={{
                                  backgroundColor: 'var(--pink-blush)',
                                  color: 'var(--pink-dark)',
                                }}
                                aria-hidden="true"
                              >
                                <Heart size={20} fill="currentColor" />
                              </div>
                            </div>
                          </motion.div>
                        </div>
                      </section>
                    );
                  }

                  default:
                    return null;
                }
              })}
            </main>

            <footer
              className="relative z-10 py-10 px-5 text-center border-t"
              style={{
                backgroundColor: 'var(--pink-blush)',
                borderColor: 'var(--pink-baby)',
              }}
            >
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {formatPersonalTokens(config.finalLetter.closing, herName, myName)}{' '}
                <span
                  onClick={handleFooterHeartClick}
                  className="inline-block select-none"
                  aria-hidden="true"
                >
                  ♡
                </span>
              </p>
            </footer>
          </>
        )}

        {/* Hidden Note Modal */}
        {activeHiddenNote && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3E2431]/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={activeHiddenNote.title}
            onClick={() => setActiveHiddenNote(null)}
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="relative w-full max-w-lg p-7 sm:p-9 border shadow-2xl"
              style={{
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--pink-rose)',
                borderRadius: 'var(--radius-card)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <span
                    className="text-xs font-medium block mb-1"
                    style={{ color: 'var(--pink-dark)' }}
                  >
                    {activeHiddenNote.category}
                  </span>
                  <h3
                    className="font-heading text-2xl font-semibold"
                    style={{ color: 'var(--text-main)' }}
                  >
                    {formatPersonalTokens(activeHiddenNote.title, herName, myName)}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveHiddenNote(null)}
                  aria-label="Close message"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[#FCE4EC] transition-colors cursor-pointer"
                  style={{ color: 'var(--text-main)' }}
                >
                  <X size={20} />
                </button>
              </div>

              <div
                className="p-5 rounded-xl border"
                style={{
                  backgroundColor: 'var(--bg-main)',
                  borderColor: 'var(--pink-baby)',
                }}
              >
                <p
                  className="text-base leading-relaxed whitespace-pre-line"
                  style={{ color: 'var(--text-main)' }}
                >
                  {formatPersonalTokens(activeHiddenNote.content, herName, myName)}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-1.5 text-xs"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <DecorativeIcon name={activeHiddenNote.icon} size={14} />
                  <span>From {myName}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveHiddenNote(null)}
                  className="min-h-[40px] px-5 py-2 rounded-full text-sm font-medium text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--pink-dark)' }}
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Memory Lightbox Modal */}
        {lightboxIdx !== null && (
          <LightboxModal
            memories={config.memories}
            currentIndex={lightboxIdx}
            resolveImageSrc={resolveMemorySrc}
            onClose={() => setLightboxIdx(null)}
            onNavigate={(next) => setLightboxIdx(next)}
          />
        )}

        {/* Hidden YouTube Player Host & Audio Element */}
        {youtubeVideoId && (
          <div
            ref={ytHostRef}
            aria-hidden="true"
            className="fixed -left-[9999px] top-0 w-[200px] h-[200px] opacity-[0.001] pointer-events-none -z-10"
          />
        )}

        {bgmSrc && (
          <audio
            ref={audioRef}
            src={bgmSrc}
            loop={config.bgm?.loop ?? true}
            onEnded={() => setIsPlayingBgm(false)}
            onPause={() => setIsPlayingBgm(false)}
            onPlay={() => setIsPlayingBgm(true)}
          />
        )}

        <div
          className={`${
            isPreview ? 'sticky ml-auto mr-4 bottom-4 w-fit' : 'fixed bottom-4 right-4'
          } z-40 flex items-center gap-2`}
        >
          <button
            type="button"
            onClick={handleToggleSfx}
            aria-label={sfxMutedState ? 'Unmute sound effects' : 'Mute sound effects'}
            title={sfxMutedState ? 'Unmute sound effects' : 'Mute sound effects'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full border shadow-md backdrop-blur-md transition-transform hover:scale-[1.03] cursor-pointer"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--card-bg) 92%, var(--pink-blush))',
              borderColor: 'var(--pink-rose)',
              color: sfxMutedState ? 'var(--text-secondary)' : 'var(--pink-dark)',
            }}
          >
            {sfxMutedState ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>

          {hasAnyBgm && (
            <button
              type="button"
              onClick={toggleBgm}
              aria-label={isPlayingBgm ? 'Pause background music' : 'Play background music'}
              className="min-h-[44px] px-4 py-2 rounded-full border shadow-md backdrop-blur-md inline-flex items-center gap-2 text-xs font-medium transition-transform hover:scale-[1.03] cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--card-bg) 92%, var(--pink-blush))',
                borderColor: 'var(--pink-rose)',
                color: 'var(--text-main)',
              }}
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: 'var(--pink-dark)' }}
              >
                {isPlayingBgm ? <Pause size={12} /> : <Play size={12} />}
              </span>
              <Music size={14} style={{ color: 'var(--pink-dark)' }} aria-hidden="true" />
              <span className="max-w-[130px] truncate">
                {config.bgm?.songTitle?.trim() || 'Blue ♡'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
