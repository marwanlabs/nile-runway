import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { RunwayLook } from '../types/runway';
import { formatEGP } from '../data/looks';
import { useCart } from '../context/CartContext';

interface EditDrawerProps {
  look: RunwayLook | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EditDrawer: React.FC<EditDrawerProps> = ({ look, isOpen, onClose }) => {
  const { addPiece, addWholeLook, isPieceInCart } = useCart();
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [wholeLookAdded, setWholeLookAdded] = useState(false);

  // Initialize default sizes whenever the active look changes
  useEffect(() => {
    if (!look) return;
    const defaults: Record<string, string> = {};
    for (const p of look.pieces) {
      defaults[p.id] = p.defaultSize;
    }
    setSelectedSizes(defaults);
    setWholeLookAdded(false);
  }, [look?.id]);

  const handleAddWholeLook = () => {
    if (!look) return;
    addWholeLook(look, selectedSizes);
    setWholeLookAdded(true);
    window.setTimeout(() => setWholeLookAdded(false), 1800);
  };

  return (
    <AnimatePresence>
      {isOpen && look && (
        <>
          {/* Mobile subtle backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="md:hidden fixed inset-0 z-40 bg-black/25 backdrop-blur-[1px]"
          />

          {/* Floating Right Card matching ASO RUNWAY "THE EDIT" */}
          <motion.aside
            initial={{ opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 48 }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            aria-label="Shop the look drawer"
            className="fixed top-20 right-3 left-3 md:left-auto md:right-5 bottom-4 md:bottom-5 z-50 md:w-[376px] bg-white rounded-2xl shadow-drawer border border-[#EFEFEF] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 pt-5 pb-4 border-b border-[#F0F0F0] flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#888888] mb-1">
                  The Edit
                </p>
                <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#666666] mb-1.5">
                  Look {look.number} · {look.audience.toUpperCase()} ·{' '}
                  {look.primaryOccasionLabel.toUpperCase()}
                </p>
                <h3 className="text-[19px] font-semibold text-[#111111] leading-snug">
                  {look.title}
                </h3>
                <p className="text-[11.5px] text-[#777777] mt-1">
                  {look.pieces.length} pieces · {look.studioNote}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close The Edit"
                className="w-7 h-7 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] flex items-center justify-center text-[#111111] shrink-0 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Scrollable Piece List */}
            <div className="flex-1 overflow-y-auto editorial-scroll divide-y divide-[#F1F1F1] px-6">
              {look.pieces.map((piece) => {
                const added = isPieceInCart(piece.id);
                const chosenSize = selectedSizes[piece.id] ?? piece.defaultSize;

                return (
                  <div key={piece.id} className="py-4 flex items-center gap-3.5">
                    {/* Thumbnail */}
                    <div className="w-14 h-14 rounded-lg bg-[#F6F5F2] overflow-hidden shrink-0 border border-[#EFECE6]">
                      <img
                        src={piece.thumbnail}
                        alt={piece.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <p className="text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#8A8A8A]">
                        {piece.category}
                      </p>
                      <p className="text-[13px] font-semibold text-[#111111] leading-snug truncate">
                        {piece.name}
                      </p>
                      <p className="text-[11px] text-[#777777] leading-snug line-clamp-1">
                        {piece.material}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[12.5px] font-semibold text-[#111111] tabular-nums">
                          {formatEGP(piece.price)}
                        </span>
                        {piece.sizes.length > 1 && (
                          <select
                            aria-label={`Select size for ${piece.name}`}
                            value={chosenSize}
                            onChange={(e) =>
                              setSelectedSizes((prev) => ({
                                ...prev,
                                [piece.id]: e.target.value,
                              }))
                            }
                            className="text-[10.5px] font-medium text-[#444444] bg-[#F6F5F2] border border-[#E5E3DD] rounded-full px-2 py-0.5 focus:outline-none focus:border-[#111111]"
                          >
                            {piece.sizes.map((sz) => (
                              <option key={sz} value={sz}>
                                {sz}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>

                    {/* Add Pill */}
                    <button
                      type="button"
                      onClick={() => addPiece(look, piece, chosenSize)}
                      className={`shrink-0 px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase border transition-all ${
                        added
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#111111] border-[#CCCCCC] hover:border-[#111111]'
                      }`}
                    >
                      {added ? (
                        <span className="inline-flex items-center gap-1">
                          <Check className="w-3 h-3" /> Added
                        </span>
                      ) : (
                        'Add'
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Sticky Footer */}
            <div className="px-6 pt-3.5 pb-5 border-t border-[#F0F0F0] bg-white">
              <button
                type="button"
                onClick={handleAddWholeLook}
                className="w-full rounded-full bg-[#111111] hover:bg-[#262626] active:scale-[0.99] text-white text-[10.5px] font-semibold tracking-[0.16em] uppercase py-3.5 transition-all"
              >
                {wholeLookAdded
                  ? 'Whole Look Added to Cart ✓'
                  : `Add the Whole Look · ${formatEGP(look.totalPrice)}`}
              </button>
              <p className="text-[10.5px] leading-[1.45] text-[#888888] mt-3">
                Made to order in our Cairo atelier in 10–14 days. Cairo delivery EGP 150;
                nationwide EGP 250.
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
