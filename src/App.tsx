import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RUNWAY_LOOKS } from './data/looks';
import { Audience, Occasion } from './types/runway';
import { Header } from './components/Header';
import { EditorialRail } from './components/EditorialRail';
import { RunwayStage } from './components/RunwayStage';
import { FilterBar } from './components/FilterBar';
import { PlaybackControls } from './components/PlaybackControls';
import { EditDrawer } from './components/EditDrawer';
import { LookbookView } from './components/LookbookView';
import { CartDrawer } from './components/CartDrawer';
import { useCart } from './context/CartContext';

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<'runway' | 'lookbook'>('runway');
  const [audience, setAudience] = useState<Audience>('everyone');
  const [occasion, setOccasion] = useState<Occasion>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const { isCartOpen } = useCart();

  const filteredLooks = useMemo(() => {
    return RUNWAY_LOOKS.filter((look) => {
      const matchAudience = audience === 'everyone' || look.audience === audience;
      const matchOccasion = occasion === 'all' || look.occasions.includes(occasion);
      return matchAudience && matchOccasion;
    });
  }, [audience, occasion]);

  // Keep currentIndex within bounds when filters change
  useEffect(() => {
    setCurrentIndex(0);
    setIsEditOpen(false);
  }, [audience, occasion]);

  const currentLook = filteredLooks[currentIndex] ?? null;

  const handleNext = useCallback(() => {
    if (filteredLooks.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % filteredLooks.length);
  }, [filteredLooks.length]);

  const handlePrev = useCallback(() => {
    if (filteredLooks.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + filteredLooks.length) % filteredLooks.length);
  }, [filteredLooks.length]);

  // Auto-Walk interval (pauses automatically when Edit or Cart drawer is open)
  useEffect(() => {
    if (!isPlaying || activeView !== 'runway' || isEditOpen || isCartOpen) return;
    if (filteredLooks.length <= 1) return;
    const id = window.setInterval(handleNext, 4500);
    return () => window.clearInterval(id);
  }, [isPlaying, activeView, isEditOpen, isCartOpen, filteredLooks.length, handleNext]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsEditOpen(false);
        return;
      }
      if (activeView !== 'runway') return;
      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === ' ' && document.activeElement === document.body) {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, handleNext, handlePrev]);

  const handleResetFilters = () => {
    setAudience('everyone');
    setOccasion('all');
  };

  const handleJumpToLook = (lookId: string, openEditDrawer: boolean) => {
    const idx = filteredLooks.findIndex((l) => l.id === lookId);
    if (idx >= 0) {
      setCurrentIndex(idx);
    } else {
      setAudience('everyone');
      setOccasion('all');
      const allIdx = RUNWAY_LOOKS.findIndex((l) => l.id === lookId);
      setCurrentIndex(allIdx >= 0 ? allIdx : 0);
    }
    setActiveView('runway');
    setIsEditOpen(openEditDrawer);
  };

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <Header activeView={activeView} onViewChange={setActiveView} />

      {activeView === 'runway' ? (
        <>
          <EditorialRail
            currentLook={currentLook}
            currentIndex={currentIndex}
            totalFiltered={filteredLooks.length}
            onSeePieces={() => setIsEditOpen(true)}
          />
          <RunwayStage
            looks={filteredLooks}
            currentIndex={currentIndex}
            onSelectIndex={(idx) => setCurrentIndex(idx)}
            onOpenEdit={() => setIsEditOpen(true)}
            onNext={handleNext}
            onPrev={handlePrev}
            onResetFilters={handleResetFilters}
          />
          <PlaybackControls
            isPlaying={isPlaying}
            disabled={filteredLooks.length <= 1}
            onPrev={handlePrev}
            onNext={handleNext}
            onTogglePlay={() => setIsPlaying((p) => !p)}
          />
        </>
      ) : (
        <LookbookView
          looks={filteredLooks}
          onWatchOnRunway={(id) => handleJumpToLook(id, false)}
          onShopLook={(id) => handleJumpToLook(id, true)}
          onResetFilters={handleResetFilters}
        />
      )}

      <FilterBar
        audience={audience}
        occasion={occasion}
        onAudienceChange={setAudience}
        onOccasionChange={setOccasion}
      />

      <EditDrawer
        look={currentLook}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />

      <CartDrawer />
    </div>
  );
};

export default App;
