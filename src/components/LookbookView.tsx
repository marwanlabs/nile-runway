import React from 'react';
import { motion } from 'framer-motion';
import { RunwayLook } from '../types/runway';
import { formatEGP } from '../data/looks';

interface LookbookViewProps {
  looks: RunwayLook[];
  onWatchOnRunway: (lookId: string) => void;
  onShopLook: (lookId: string) => void;
  onResetFilters: () => void;
}

export const LookbookView: React.FC<LookbookViewProps> = ({
  looks,
  onWatchOnRunway,
  onShopLook,
  onResetFilters,
}) => {
  return (
    <section className="min-h-screen bg-white pt-24 pb-28 px-5 md:px-10 max-w-[1440px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 border-b border-[#EFEFEF] pb-6">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#777777] mb-1.5">
            Season 2026 · Men, Boys &amp; Girls
          </p>
          <h1 className="font-serif-editorial text-3xl md:text-5xl text-[#111111] leading-none">
            The Lookbook
          </h1>
        </div>
        <p className="text-xs text-[#666666] max-w-sm">
          Explore every look in the collection. Select any look to step onto the runway or
          shop its individual pieces.
        </p>
      </div>

      {looks.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-serif-editorial text-2xl text-[#111111] mb-2">
            No looks match this filter
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-3 rounded-full bg-[#111111] text-white text-[10.5px] font-semibold tracking-[0.16em] uppercase px-6 py-2.5"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {looks.map((look, idx) => (
            <motion.article
              key={look.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="group flex flex-col"
            >
              {/* Studio Portrait Frame */}
              <div
                onClick={() => onWatchOnRunway(look.id)}
                className="relative aspect-[3/4] bg-[#FAFAFA] rounded-2xl overflow-hidden flex items-end justify-center pt-8 pb-4 px-6 cursor-pointer border border-[#F0F0F0] group-hover:border-[#DCDCDC] transition-colors"
              >
                <span className="absolute top-4 left-4 font-serif-editorial text-xl text-[#111111]">
                  {look.number}
                </span>
                <span className="absolute top-4 right-4 text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#666666] bg-white/90 px-2.5 py-1 rounded-full border border-[#ECECEC]">
                  {look.audience}
                </span>
                <img
                  src={look.heroImage}
                  alt={look.title}
                  className="h-full w-auto object-contain object-bottom group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>

              {/* Meta & Actions */}
              <div className="pt-4 flex flex-col gap-1">
                <h2 className="text-[15px] font-semibold text-[#111111]">{look.title}</h2>
                <p className="text-[12px] text-[#6B6B6B]">
                  {look.primaryOccasionLabel} · {look.pieces.length} pieces ·{' '}
                  <span className="text-[#111111] font-medium">
                    {formatEGP(look.totalPrice)}
                  </span>
                </p>
                <div className="flex items-center gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => onWatchOnRunway(look.id)}
                    className="flex-1 rounded-full bg-[#111111] text-white text-[10px] font-semibold tracking-[0.15em] uppercase py-2.5 hover:bg-[#2a2a2a] transition-colors"
                  >
                    Watch on Runway
                  </button>
                  <button
                    type="button"
                    onClick={() => onShopLook(look.id)}
                    className="flex-1 rounded-full border border-[#CCCCCC] hover:border-[#111111] text-[#111111] text-[10px] font-semibold tracking-[0.15em] uppercase py-2.5 transition-colors"
                  >
                    Shop Pieces
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
};
