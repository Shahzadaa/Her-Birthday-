import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Flower2, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { DesignSettings, NicknameItem } from '../../types/birthday';
import { launchRomanticConfetti } from '../../utils/confetti';
import { playBalloonPopSound, playSparkleChimeSound } from '../../utils/soundEngine';
import { BotanicalDividerSvg } from '../illustrations/RomanticIllustrations';

interface BalloonBurstSectionProps {
  heading: string;
  nicknames: NicknameItem[];
  design: DesignSettings;
  onContinueToNext?: () => void;
}

const BALLOON_PALETTE = [
  { fill: '#F8C8DC', stroke: '#D989A9', sheen: '#FFF5F9' },
  { fill: '#FBCFE8', stroke: '#DB7DA4', sheen: '#FFFFFF' },
  { fill: '#EFA7C1', stroke: '#C96D92', sheen: '#FFF0F5' },
  { fill: '#FCE4EC', stroke: '#E091B2', sheen: '#FFFFFF' },
  { fill: '#F4B6CE', stroke: '#B85F83', sheen: '#FFF5F8' },
];

const FLOAT_PATTERNS = [
  { y: [-8, 10, -8], x: [-5, 6, -5], rotateDelta: 3.5, duration: 4.4 },
  { y: [9, -9, 9], x: [6, -5, 6], rotateDelta: -3, duration: 5.0 },
  { y: [-10, 7, -10], x: [4, -6, 4], rotateDelta: 3, duration: 4.7 },
  { y: [7, -11, 7], x: [-6, 4, -6], rotateDelta: -3.5, duration: 5.3 },
];

const SCATTER_PRESETS = [
  {
    tx: -10,
    ty: -24,
    baseRotate: -10,
    scale: 1.06,
    slotWidth: 'w-[144px] sm:w-[205px]',
    cardRotate: -3,
  },
  {
    tx: 11,
    ty: 26,
    baseRotate: 9,
    scale: 0.94,
    slotWidth: 'w-[138px] sm:w-[238px]',
    cardRotate: 2.5,
  },
  {
    tx: -6,
    ty: -20,
    baseRotate: -5,
    scale: 1.0,
    slotWidth: 'w-[146px] sm:w-[184px]',
    cardRotate: -2,
  },
  {
    tx: 10,
    ty: 22,
    baseRotate: 11,
    scale: 0.97,
    slotWidth: 'w-[140px] sm:w-[228px]',
    cardRotate: 3.2,
  },
  {
    tx: -11,
    ty: -12,
    baseRotate: -11,
    scale: 1.05,
    slotWidth: 'w-[148px] sm:w-[196px]',
    cardRotate: -2.4,
  },
  {
    tx: 8,
    ty: 24,
    baseRotate: 6,
    scale: 0.93,
    slotWidth: 'w-[136px] sm:w-[218px]',
    cardRotate: 1.8,
  },
  {
    tx: -4,
    ty: -26,
    baseRotate: 8,
    scale: 1.03,
    slotWidth: 'w-[144px] sm:w-[244px]',
    cardRotate: -3.2,
  },
];

const BalloonSvg: React.FC<{
  fill: string;
  stroke: string;
  sheen: string;
  sizeClass?: string;
}> = ({ fill, stroke, sheen, sizeClass = 'w-28 h-36 sm:w-32 sm:h-40' }) => (
  <svg
    viewBox="0 0 140 185"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={sizeClass}
    aria-hidden="true"
  >
    {/* Soft drop shadow */}
    <ellipse cx="70" cy="128" rx="34" ry="6" fill={stroke} opacity="0.14" />

    {/* Curling ribbon string */}
    <path
      d="M70 116C64 130 78 142 68 156C61 166 72 175 68 182"
      stroke={stroke}
      strokeWidth="1.6"
      strokeLinecap="round"
    />

    {/* Balloon body */}
    <path
      d="M70 10C41 10 20 33 20 62C20 88 43 108 66 113L62 120H78L74 113C97 108 120 88 120 62C120 33 99 10 70 10Z"
      fill={fill}
      stroke={stroke}
      strokeWidth="1.8"
    />

    {/* Glossy highlight */}
    <path
      d="M42 32C35 40 32 50 34 61"
      stroke={sheen}
      strokeWidth="4.5"
      strokeLinecap="round"
      opacity="0.85"
    />
    <circle cx="48" cy="25" r="2.6" fill={sheen} opacity="0.85" />

    {/* Delicate heart emblem on balloon */}
    <path
      d="M70 57c-2.8-3.8-8.6-3.2-10.3 1-1.5 3.6 1.8 7.6 10.3 12.3 8.5-4.7 11.8-8.7 10.3-12.3-1.7-4.2-7.5-4.8-10.3-1z"
      fill="#FFFFFF"
      opacity="0.72"
    />
  </svg>
);

export const BalloonBurstSection: React.FC<BalloonBurstSectionProps> = ({
  heading,
  nicknames,
  design,
  onContinueToNext,
}) => {
  const [poppedMap, setPoppedMap] = useState<Record<string, boolean>>({});
  const [justPoppedId, setJustPoppedId] = useState<string | null>(null);
  const [showFinalStage, setShowFinalStage] = useState(false);
  const [finalBalloonPopped, setFinalBalloonPopped] = useState(false);
  const [finalBurstActive, setFinalBurstActive] = useState(false);

  const reducedMotion = design.animationIntensity === 'reduced';
  const poppedCount = nicknames.filter((n) => poppedMap[n.id]).length;
  const allBurst = nicknames.length > 0 && poppedCount === nicknames.length;

  const handleBurstBalloon = (id: string) => {
    if (poppedMap[id]) return;
    playBalloonPopSound(false);
    setJustPoppedId(id);

    const nextCount = poppedCount + 1;
    setPoppedMap((prev) => ({ ...prev, [id]: true }));

    if (nextCount === nicknames.length) {
      launchRomanticConfetti(
        [design.pinkBaby, design.pinkRose, design.pinkDark, '#FFFFFF'],
        55
      );
    } else if (nextCount % 2 === 1) {
      launchRomanticConfetti([design.pinkBaby, design.pinkRose, '#FFFFFF'], 22);
    }

    window.setTimeout(() => {
      setJustPoppedId((curr) => (curr === id ? null : curr));
    }, 550);
  };

  const handleOpenFinalStage = () => {
    playSparkleChimeSound();
    setShowFinalStage(true);
    setFinalBalloonPopped(false);
    setFinalBurstActive(false);
  };

  const handlePopFinalBalloon = () => {
    if (finalBalloonPopped) return;
    playBalloonPopSound(true);
    setFinalBurstActive(true);
    setFinalBalloonPopped(true);
    launchRomanticConfetti(
      [design.pinkBaby, design.pinkRose, design.pinkDusty, design.pinkDark, '#FFFFFF'],
      90
    );
    window.setTimeout(() => setFinalBurstActive(false), 900);
  };

  const handleReplay = () => {
    setPoppedMap({});
    setJustPoppedId(null);
    setShowFinalStage(false);
    setFinalBalloonPopped(false);
    setFinalBurstActive(false);
  };

  return (
    <section
      id="birthday-section-balloons"
      className="relative py-16 sm:py-24 px-5 overflow-hidden"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--pink-blush) 45%, var(--bg-main))',
      }}
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <BotanicalDividerSvg className="w-44 h-7 mx-auto mb-4" />
          <h2
            className="font-heading text-2xl sm:text-4xl font-semibold text-balance mb-3"
            style={{ color: 'var(--text-main)' }}
          >
            {heading}
          </h2>
          {nicknames.length > 0 && (
            <p
              className="text-sm sm:text-base tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              {allBurst
                ? `All ${nicknames.length} balloons burst ♡`
                : `${poppedCount} of ${nicknames.length} balloons popped · Tap each balloon`}
            </p>
          )}
        </div>

        {/* Scattered Organic Floating Balloons & Revealed Nicknames */}
        {nicknames.length > 0 ? (
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-4 sm:gap-x-7 sm:gap-y-6 py-8">
            {nicknames.map((nick, idx) => {
              const isPopped = !!poppedMap[nick.id];
              const isBursting = justPoppedId === nick.id;
              const palette = BALLOON_PALETTE[idx % BALLOON_PALETTE.length];
              const pattern = FLOAT_PATTERNS[idx % FLOAT_PATTERNS.length];
              const scatter =
                SCATTER_PRESETS[(idx * 3 + (idx % 2)) % SCATTER_PRESETS.length];

              return (
                <div
                  key={nick.id}
                  className={`relative ${scatter.slotWidth} min-h-[205px] sm:min-h-[230px] flex items-center justify-center`}
                >
                  <div
                    className="relative w-full flex items-center justify-center"
                    style={{
                      transform: `translate(${scatter.tx}px, ${scatter.ty}px)`,
                    }}
                  >
                    {/* Popping Hearts & Sparkles Effect */}
                    <AnimatePresence>
                      {isBursting && !reducedMotion && (
                        <motion.div
                          initial={{ scale: 0.5, opacity: 1 }}
                          animate={{ scale: 1.5, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.45 }}
                          className="pointer-events-none absolute inset-0 flex items-center justify-center z-20"
                          aria-hidden="true"
                        >
                          <div
                            className="w-24 h-24 rounded-full border-2 border-dashed"
                            style={{ borderColor: 'var(--pink-dark)' }}
                          />
                          <Sparkles
                            size={22}
                            className="absolute -top-1 right-4"
                            style={{ color: 'var(--pink-dark)' }}
                          />
                          <Heart
                            size={18}
                            fill="currentColor"
                            className="absolute bottom-2 left-4"
                            style={{ color: 'var(--pink-rose)' }}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {!isPopped ? (
                      <motion.button
                        type="button"
                        onClick={() => handleBurstBalloon(nick.id)}
                        aria-label={`Burst balloon ${idx + 1} to reveal nickname`}
                        initial={false}
                        animate={
                          reducedMotion
                            ? { rotate: scatter.baseRotate, scale: scatter.scale }
                            : {
                                y: pattern.y,
                                x: pattern.x,
                                rotate: [
                                  scatter.baseRotate - pattern.rotateDelta,
                                  scatter.baseRotate + pattern.rotateDelta,
                                  scatter.baseRotate - pattern.rotateDelta,
                                ],
                                scale: scatter.scale,
                              }
                        }
                        transition={
                          reducedMotion
                            ? undefined
                            : {
                                duration: pattern.duration,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }
                        }
                        whileHover={
                          reducedMotion ? undefined : { scale: scatter.scale * 1.07 }
                        }
                        whileTap={
                          reducedMotion ? undefined : { scale: scatter.scale * 0.9 }
                        }
                        className="group relative flex flex-col items-center justify-center p-2 cursor-pointer focus-visible:outline-2 rounded-2xl"
                      >
                        <BalloonSvg
                          fill={palette.fill}
                          stroke={palette.stroke}
                          sheen={palette.sheen}
                          sizeClass="w-24 h-32 sm:w-28 sm:h-36 drop-shadow-sm transition-transform"
                        />
                      </motion.button>
                    ) : (
                      <motion.div
                        initial={
                          reducedMotion
                            ? false
                            : { opacity: 0, scale: 0.78, y: 10, rotate: scatter.cardRotate }
                        }
                        animate={{
                          opacity: 1,
                          scale: 1,
                          y: 0,
                          rotate: scatter.cardRotate,
                        }}
                        whileHover={reducedMotion ? undefined : { rotate: 0, scale: 1.03 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full max-w-[180px] p-5 text-center border shadow-sm flex flex-col items-center justify-center min-h-[128px]"
                        style={{
                          backgroundColor: 'var(--card-bg)',
                          borderColor: 'var(--pink-rose)',
                          borderRadius: 'var(--radius-card)',
                        }}
                      >
                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center mb-2.5"
                          style={{
                            backgroundColor: 'var(--pink-blush)',
                            color: 'var(--pink-dark)',
                          }}
                          aria-hidden="true"
                        >
                          <Heart size={15} fill="currentColor" />
                        </span>
                        <p
                          className="font-heading text-xl sm:text-2xl font-semibold text-balance"
                          style={{ color: 'var(--text-main)' }}
                        >
                          {nick.text}
                        </p>
                      </motion.div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="max-w-md mx-auto p-6 rounded-2xl border text-center"
            style={{
              backgroundColor: 'var(--card-bg)',
              borderColor: 'var(--pink-baby)',
            }}
          >
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Add nicknames in the private editing dashboard to fill this sky with
              balloons.
            </p>
          </div>
        )}

        {/* Transition Button — strictly hidden until EVERY nickname balloon is burst */}
        <AnimatePresence>
          {allBurst && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="mt-10 text-center"
            >
              <button
                type="button"
                onClick={handleOpenFinalStage}
                className="min-h-[50px] px-8 py-3.5 rounded-full text-base font-medium text-white shadow-md transition-transform hover:scale-[1.04] active:scale-[0.98] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: 'var(--pink-dark)' }}
              >
                <span>There&apos;s more...</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Full-Screen Final Balloon Surprise Section */}
      <AnimatePresence>
        {showFinalStage && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            role="dialog"
            aria-modal="true"
            aria-label="My personal favourite nickname for you"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 py-10 text-center overflow-y-auto"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, var(--pink-blush) 0%, var(--bg-main) 75%)',
              color: 'var(--text-main)',
            }}
          >
            {/* Subtle surrounding hearts, sparkles, and tiny flowers */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <Heart
                size={20}
                className="absolute top-[14%] left-[12%] opacity-35 animate-float-gentle"
                style={{ color: 'var(--pink-rose)' }}
              />
              <Sparkles
                size={22}
                className="absolute top-[18%] right-[14%] opacity-40 animate-float-gentle"
                style={{ color: 'var(--pink-dark)' }}
              />
              <Flower2
                size={22}
                className="absolute bottom-[18%] left-[15%] opacity-35 animate-float-gentle"
                style={{ color: 'var(--pink-dusty)' }}
              />
              <Heart
                size={18}
                fill="currentColor"
                className="absolute bottom-[16%] right-[12%] opacity-30 animate-float-gentle"
                style={{ color: 'var(--pink-rose)' }}
              />
              <Flower2
                size={18}
                className="hidden sm:block absolute top-[46%] left-[8%] opacity-30"
                style={{ color: 'var(--pink-rose)' }}
              />
              <Sparkles
                size={18}
                className="hidden sm:block absolute top-[48%] right-[8%] opacity-30"
                style={{ color: 'var(--pink-dusty)' }}
              />
            </div>

            <div className="relative z-10 max-w-2xl w-full mx-auto flex flex-col items-center">
              <motion.h2
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="font-heading text-2xl sm:text-4xl md:text-5xl font-semibold text-balance mb-10"
                style={{ color: 'var(--text-main)' }}
              >
                And my personal favourite nickname for you...
              </motion.h2>

              <div className="relative min-h-[280px] flex items-center justify-center w-full">
                {/* Popping celebration burst */}
                <AnimatePresence>
                  {finalBurstActive && !reducedMotion && (
                    <motion.div
                      initial={{ scale: 0.4, opacity: 1 }}
                      animate={{ scale: 2.1, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.7 }}
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <div
                        className="w-40 h-40 rounded-full border-2 border-dashed"
                        style={{ borderColor: 'var(--pink-dark)' }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {!finalBalloonPopped ? (
                  <motion.button
                    type="button"
                    onClick={handlePopFinalBalloon}
                    aria-label="Pop the final baby-pink balloon"
                    animate={
                      reducedMotion
                        ? undefined
                        : {
                            y: [-10, 10, -10],
                          }
                    }
                    transition={
                      reducedMotion
                        ? undefined
                        : {
                            duration: 3.4,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }
                    }
                    whileHover={reducedMotion ? undefined : { scale: 1.06 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                    className="flex flex-col items-center justify-center cursor-pointer focus-visible:outline-2 rounded-3xl p-4"
                  >
                    <BalloonSvg
                      fill="#F8C8DC"
                      stroke="#B85F83"
                      sheen="#FFFFFF"
                      sizeClass="w-44 h-56 sm:w-52 sm:h-64 drop-shadow-lg"
                    />
                    <span
                      className="mt-2 text-xs sm:text-sm font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Tap to pop
                    </span>
                  </motion.button>
                ) : (
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, scale: 0.86, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col items-center space-y-8"
                  >
                    <div
                      className="px-10 py-9 sm:px-16 sm:py-12 border shadow-lg"
                      style={{
                        backgroundColor: 'var(--card-bg)',
                        borderColor: 'var(--pink-rose)',
                        borderRadius: 'var(--radius-card)',
                      }}
                    >
                      <h3
                        className="font-heading text-6xl sm:text-7xl md:text-8xl font-bold tracking-tight"
                        style={{ color: 'var(--pink-dark)' }}
                      >
                        Love ♡
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setShowFinalStage(false);
                          onContinueToNext?.();
                        }}
                        className="min-h-[48px] px-7 py-3 rounded-full text-sm sm:text-base font-medium text-white shadow-md transition-transform hover:scale-[1.03] cursor-pointer whitespace-nowrap"
                        style={{ backgroundColor: 'var(--pink-dark)' }}
                      >
                        Continue Exploring ♡
                      </button>
                      <button
                        type="button"
                        onClick={handleReplay}
                        className="min-h-[44px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium border inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        style={{
                          borderColor: 'var(--pink-rose)',
                          backgroundColor: 'var(--card-bg)',
                          color: 'var(--text-main)',
                        }}
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                        <span>Replay Balloons</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
