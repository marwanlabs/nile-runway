import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RunwayLook } from '../types/runway';

interface RunwayStageProps {
  looks: RunwayLook[];
  currentIndex: number;
  onSelectIndex: (index: number) => void;
  onOpenEdit: () => void;
  onNext: () => void;
  onPrev: () => void;
  onResetFilters: () => void;
}

interface SlotStyle {
  leftPercent: number;
  bottomPercent: number;
  scale: number;
  blur: number;
  opacity: number;
  zIndex: number;
}

// Perspective diagonal queue matching the reference runway geometry
const DESKTOP_SLOTS: SlotStyle[] = [
  { leftPercent: 34, bottomPercent: 8, scale: 1.0, blur: 0, opacity: 1, zIndex: 25 },
  { leftPercent: 57, bottomPercent: 10, scale: 0.68, blur: 0, opacity: 1, zIndex: 20 },
  { leftPercent: 70, bottomPercent: 11.5, scale: 0.52, blur: 0.6, opacity: 0.96, zIndex: 18 },
  { leftPercent: 79, bottomPercent: 12.5, scale: 0.42, blur: 1.5, opacity: 0.9, zIndex: 16 },
  { leftPercent: 86, bottomPercent: 13.5, scale: 0.34, blur: 2.5, opacity: 0.82, zIndex: 14 },
  { leftPercent: 91, bottomPercent: 14, scale: 0.27, blur: 3.5, opacity: 0.72, zIndex: 12 },
];

export const RunwayStage: React.FC<RunwayStageProps> = ({
  looks,
  currentIndex,
  onSelectIndex,
  onOpenEdit,
  onNext,
  onPrev,
  onResetFilters,
}) => {
  const [heroSettledId, setHeroSettledId] = useState<string | null>(
    looks[currentIndex]?.id ?? null
  );
  const touchStartX = useRef<number | null>(null);

  const activeLook = looks[currentIndex] ?? null;

  // Trigger walk -> hero crossfade shortly after arriving in Slot 0
  useEffect(() => {
    if (!activeLook) return;
    setHeroSettledId(null);
    const timer = window.setTimeout(() => {
      setHeroSettledId(activeLook.id);
    }, 340);
    return () => window.clearTimeout(timer);
  }, [activeLook?.id]);

  if (looks.length === 0) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center px-6 text-center bg-white">
        <p className="font-serif-editorial text-3xl text-[#111111] mb-2">
          No looks match this filter
        </p>
        <p className="text-sm text-[#6B6B6B] mb-6 max-w-sm">
          Try switching the audience or occasion filter to explore our Men, Boys &amp; Girls
          runway collection.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="rounded-full bg-[#111111] text-white text-[11px] font-semibold tracking-[0.16em] uppercase px-6 py-2.5 hover:bg-[#2a2a2a] transition-colors"
        >
          Show All Looks
        </button>
      </div>
    );
  }

  // Build visible ordered queue starting at currentIndex (up to 6 visible slots)
  const visibleCount = Math.min(looks.length, DESKTOP_SLOTS.length);
  const visibleItems: { look: RunwayLook; originalIndex: number; slotIndex: number }[] = [];
  for (let offset = 0; offset < visibleCount; offset++) {
    const idx = (currentIndex + offset) % looks.length;
    visibleItems.push({
      look: looks[idx],
      originalIndex: idx,
      slotIndex: offset,
    });
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 45) {
      if (dx < 0) onNext();
      else onPrev();
    }
  };

  return (
    <main
      className="relative h-screen w-screen overflow-hidden bg-white select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Desktop Perspective Runway Queue */}
      <div className="hidden md:block relative w-full h-full">
        <AnimatePresence initial={false} mode="popLayout">
          {visibleItems.map(({ look, originalIndex, slotIndex }) => {
            const slot = DESKTOP_SLOTS[slotIndex];
            const isHero = slotIndex === 0;
            const showHeroPose = isHero && heroSettledId === look.id;
            const hasDistinctWalk = look.walkImage !== look.heroImage;

            return (
              <motion.div
                key={look.id}
                layout={false}
                initial={{
                  left: `${Math.min(98, slot.leftPercent + 7)}%`,
                  bottom: `${slot.bottomPercent}%`,
                  scale: Math.max(0.18, slot.scale * 0.85),
                  opacity: 0,
                  filter: `blur(${slot.blur + 2}px)`,
                }}
                animate={{
                  left: `${slot.leftPercent}%`,
                  bottom: `${slot.bottomPercent}%`,
                  scale: slot.scale,
                  opacity: slot.opacity,
                  filter: `blur(${slot.blur}px)`,
                }}
                exit={{
                  left: '26%',
                  bottom: '8%',
                  scale: 1.03,
                  opacity: 0,
                  filter: 'blur(0px)',
                  transition: { duration: 0.42, ease: 'easeInOut' },
                }}
                transition={{
                  type: 'spring',
                  stiffness: 155,
                  damping: 25,
                  mass: 0.9,
                }}
                style={{
                  zIndex: slot.zIndex,
                  transformOrigin: 'bottom center',
                }}
                onClick={() => {
                  if (isHero) onOpenEdit();
                  else onSelectIndex(originalIndex);
                }}
                className={`absolute -translate-x-1/2 h-[78vh] max-h-[820px] flex items-end justify-center ${
                  isHero ? 'cursor-pointer group' : 'cursor-pointer hover:brightness-[1.02]'
                }`}
                role="button"
                tabIndex={isHero ? 0 : -1}
                aria-label={
                  isHero
                    ? `Shop ${look.title}`
                    : `Bring ${look.title} to front of runway`
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isHero) onOpenEdit();
                    else onSelectIndex(originalIndex);
                  }
                }}
              >
                {/* Soft Studio Floor Contact Shadow */}
                <div
                  className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 w-[58%] h-5 rounded-full"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0.06) 45%, rgba(0,0,0,0) 75%)',
                  }}
                />

                {/* Model Image Stack (Walking Cutout -> Hero Crossfade) */}
                <div
                  className={`relative h-full w-[380px] flex items-end justify-center ${
                    showHeroPose ? 'animate-runway-poise' : ''
                  }`}
                >
                  {/* Walking / Queue Cutout */}
                  <img
                    src={look.walkImage}
                    alt={`${look.title} runway walk`}
                    draggable={false}
                    className={`h-full w-auto max-w-none object-contain object-bottom transition-opacity duration-500 ${
                      showHeroPose && hasDistinctWalk ? 'opacity-0' : 'opacity-100'
                    }`}
                  />

                  {/* Front-Facing Hero Pose / Optional Video Loop */}
                  {isHero && hasDistinctWalk && (
                    <img
                      src={look.heroImage}
                      alt={look.title}
                      draggable={false}
                      className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-full w-auto max-w-none object-contain object-bottom transition-opacity duration-500 ${
                        showHeroPose ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  )}

                  {isHero && look.heroVideo && (
                    <video
                      src={look.heroVideo}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-full w-auto object-contain object-bottom mix-blend-multiply transition-opacity duration-500 ${
                        showHeroPose ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Mobile Compact Runway View */}
      <div className="md:hidden relative w-full h-full flex items-center justify-center pt-16 pb-40">
        <AnimatePresence mode="wait">
          {activeLook && (
            <motion.div
              key={activeLook.id}
              initial={{ opacity: 0, x: 36, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -36, scale: 0.96 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              onClick={onOpenEdit}
              className="relative h-[58vh] flex items-end justify-center cursor-pointer"
            >
              <div
                className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 w-40 h-4 rounded-full"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0) 75%)',
                }}
              />
              <img
                src={activeLook.heroImage}
                alt={activeLook.title}
                className="h-full w-auto object-contain object-bottom animate-runway-poise"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
};
