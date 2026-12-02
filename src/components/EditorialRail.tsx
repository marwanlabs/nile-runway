import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RunwayLook } from '../types/runway';
import { formatEGP } from '../data/looks';

interface EditorialRailProps {
  currentLook: RunwayLook | null;
  currentIndex: number;
  totalFiltered: number;
  onSeePieces: () => void;
}

export const EditorialRail: React.FC<EditorialRailProps> = ({
  currentLook,
  currentIndex,
  totalFiltered,
  onSeePieces,
}) => {
  return (
    <aside className="pointer-events-none fixed inset-y-0 left-0 z-30 flex flex-col justify-between px-5 md:px-10 pt-20 pb-20 md:pb-8 w-full md:w-[300px] lg:w-[340px]">
      {/* Top-Left Editorial Title */}
      <div className="pointer-events-auto max-w-[260px]">
        <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#6B6B6B] mb-2">
          Season 2026
        </p>
        <h1 className="font-serif-editorial text-[32px] md:text-[42px] leading-[1.02] font-medium text-[#111111] tracking-[-0.01em] mb-3">
          Tailored to
          <br />
          evening
        </h1>
        <p className="hidden md:block text-[12.5px] leading-[1.55] text-[#555555]">
          Curated runway looks for men, boys and girls — from gala to weekend. Tap the look in
          front to shop its pieces.
        </p>
      </div>

      {/* Bottom-Left Active Look Metadata */}
      <div className="pointer-events-auto flex flex-col items-start">
        <AnimatePresence mode="wait">
          {currentLook && (
            <motion.div
              key={currentLook.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="mb-5 md:mb-7"
            >
              <div className="font-serif-editorial text-[28px] md:text-[34px] leading-none text-[#111111] mb-1.5">
                {currentLook.number}
              </div>
              <h2 className="text-[14px] md:text-[15px] font-semibold text-[#111111] leading-snug mb-1">
                {currentLook.title}
              </h2>
              <p className="text-[12px] text-[#6B6B6B] mb-4">
                {currentLook.primaryOccasionLabel} · {currentLook.pieces.length} pieces ·{' '}
                {formatEGP(currentLook.totalPrice)}
              </p>
              <button
                type="button"
                onClick={onSeePieces}
                className="inline-flex items-center justify-center rounded-full bg-[#111111] text-white text-[10px] font-semibold tracking-[0.18em] uppercase px-5 py-2.5 hover:bg-[#2a2a2a] active:scale-[0.98] transition-all"
              >
                See the pieces
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom-most counter */}
        <div className="text-[11px] font-medium tracking-[0.12em] text-[#777777] tabular-nums">
          {totalFiltered > 0
            ? `${String(currentIndex + 1).padStart(2, '0')} / ${String(totalFiltered).padStart(2, '0')}`
            : '00 / 00'}
        </div>
      </div>
    </aside>
  );
};
