import React from 'react';
import { useCart } from '../context/CartContext';

interface HeaderProps {
  activeView: 'runway' | 'lookbook';
  onViewChange: (view: 'runway' | 'lookbook') => void;
}

export const Header: React.FC<HeaderProps> = ({ activeView, onViewChange }) => {
  const { totalCount, setIsCartOpen } = useCart();

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-sm px-5 md:px-10 flex items-center justify-between">
      {/* Left Navigation */}
      <nav className="flex items-center gap-6" aria-label="Primary">
        <button
          type="button"
          onClick={() => onViewChange('runway')}
          className={`text-[11px] font-medium tracking-[0.18em] uppercase pb-1 transition-colors border-b ${
            activeView === 'runway'
              ? 'text-[#111111] border-[#111111]'
              : 'text-[#888888] border-transparent hover:text-[#111111]'
          }`}
        >
          Runway
        </button>
        <button
          type="button"
          onClick={() => onViewChange('lookbook')}
          className={`text-[11px] font-medium tracking-[0.18em] uppercase pb-1 transition-colors border-b ${
            activeView === 'lookbook'
              ? 'text-[#111111] border-[#111111]'
              : 'text-[#888888] border-transparent hover:text-[#111111]'
          }`}
        >
          Lookbook
        </button>
      </nav>

      {/* Center Editorial Wordmark */}
      <button
        type="button"
        onClick={() => onViewChange('runway')}
        className="flex items-baseline gap-2.5 select-none group"
        aria-label="Nile Runway Cairo"
      >
        <span className="font-serif-editorial text-xl sm:text-[26px] md:text-[30px] font-semibold tracking-[0.06em] text-[#111111] leading-none">
          NILE RUNWAY
        </span>
        <span className="hidden sm:inline-block text-[10px] font-medium tracking-[0.22em] text-[#444444] uppercase">
          CAIRO
        </span>
      </button>

      {/* Right Cart Trigger */}
      <button
        type="button"
        onClick={() => setIsCartOpen(true)}
        className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#111111] hover:opacity-75 transition-opacity"
        aria-label={`Open shopping bag with ${totalCount} items`}
      >
        <span>Cart</span>
        <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#111111] text-white text-[10px] font-semibold tabular-nums">
          {totalCount}
        </span>
      </button>
    </header>
  );
};
