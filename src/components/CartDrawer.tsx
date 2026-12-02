import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatEGP } from '../data/looks';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    updateSize,
    removeItem,
    clearCart,
    subtotal,
    totalCount,
  } = useCart();
  const [checkedOut, setCheckedOut] = useState(false);

  const deliveryFee = items.length > 0 ? 150 : 0;
  const grandTotal = subtotal + deliveryFee;

  const handleCheckout = () => {
    setCheckedOut(true);
    window.setTimeout(() => {
      clearCart();
    }, 300);
  };

  const handleClose = () => {
    setIsCartOpen(false);
    setCheckedOut(false);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 32 }}
            aria-label="Shopping bag"
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[420px] bg-white shadow-drawer flex flex-col"
          >
            {/* Header */}
            <div className="px-6 h-16 border-b border-[#EFEFEF] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#111111]" />
                <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#111111]">
                  Shopping Bag ({totalCount})
                </span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close shopping bag"
                className="w-8 h-8 rounded-full hover:bg-[#F4F4F4] flex items-center justify-center text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto editorial-scroll px-6 py-4">
              {checkedOut ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <CheckCircle2 className="w-12 h-12 text-[#111111] mb-4 stroke-[1.5]" />
                  <h3 className="font-serif-editorial text-2xl text-[#111111] mb-2">
                    Order Reserved
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed max-w-[270px] mb-6">
                    Thank you for shopping NILE RUNWAY Cairo. Our atelier team will confirm
                    measurements and delivery shortly.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-full bg-[#111111] text-white text-[10.5px] font-semibold tracking-[0.16em] uppercase px-6 py-2.5"
                  >
                    Continue Watching Runway
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <p className="font-serif-editorial text-2xl text-[#111111] mb-2">
                    Your bag is empty
                  </p>
                  <p className="text-xs text-[#777777] max-w-[240px]">
                    Tap any model at the front of the runway to explore and add pieces to
                    your bag.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#F0F0F0]">
                  {items.map((item) => (
                    <div key={item.key} className="py-4 flex gap-3.5">
                      <div className="w-16 h-16 rounded-lg bg-[#F6F5F2] overflow-hidden shrink-0 border border-[#EFECE6]">
                        <img
                          src={item.piece.thumbnail}
                          alt={item.piece.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#888888]">
                              Look {item.lookNumber} · {item.piece.category}
                            </p>
                            <p className="text-[13px] font-semibold text-[#111111] leading-snug">
                              {item.piece.name}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.piece.name}`}
                            className="text-[#999999] hover:text-[#111111] p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-2.5">
                          <div className="flex items-center gap-2">
                            {item.piece.sizes.length > 1 ? (
                              <select
                                value={item.selectedSize}
                                onChange={(e) => updateSize(item.key, e.target.value)}
                                className="text-[10.5px] font-medium bg-[#F6F5F2] border border-[#E5E3DD] rounded-full px-2 py-0.5"
                              >
                                {item.piece.sizes.map((sz) => (
                                  <option key={sz} value={sz}>
                                    {sz}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span className="text-[10.5px] text-[#777777]">
                                {item.selectedSize}
                              </span>
                            )}

                            <div className="inline-flex items-center border border-[#E0E0E0] rounded-full">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, -1)}
                                className="w-6 h-6 flex items-center justify-center text-[#111111]"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-[11px] font-semibold px-1.5 tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, 1)}
                                className="w-6 h-6 flex items-center justify-center text-[#111111]"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <span className="text-[13px] font-semibold text-[#111111] tabular-nums">
                            {formatEGP(item.piece.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Summary */}
            {!checkedOut && items.length > 0 && (
              <div className="px-6 py-5 border-t border-[#EFEFEF] bg-white space-y-3">
                <div className="flex justify-between text-xs text-[#666666]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatEGP(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#666666]">
                  <span>Cairo Atelier Delivery</span>
                  <span className="tabular-nums">{formatEGP(deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-[#111111] pt-2 border-t border-[#F0F0F0]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatEGP(grandTotal)}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full rounded-full bg-[#111111] hover:bg-[#262626] text-white text-[11px] font-semibold tracking-[0.16em] uppercase py-3.5 transition-colors"
                >
                  Reserve Order · {formatEGP(grandTotal)}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
