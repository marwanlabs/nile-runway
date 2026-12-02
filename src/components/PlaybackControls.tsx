import React from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

interface PlaybackControlsProps {
  isPlaying: boolean;
  disabled: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  disabled,
  onPrev,
  onNext,
  onTogglePlay,
}) => {
  return (
    <div className="fixed bottom-4 md:bottom-6 right-5 md:right-10 z-30 hidden sm:flex items-center gap-2">
      <button
        type="button"
        onClick={onPrev}
        disabled={disabled}
        aria-label="Previous look"
        className="w-9 h-9 rounded-full border border-[#DCDCDC] bg-white flex items-center justify-center text-[#111111] hover:border-[#111111] disabled:opacity-35 disabled:pointer-events-none transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={onTogglePlay}
        disabled={disabled}
        aria-label={isPlaying ? 'Pause runway walk' : 'Auto-walk runway'}
        className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors disabled:opacity-35 disabled:pointer-events-none ${
          isPlaying
            ? 'border-[#111111] bg-[#111111] text-white'
            : 'border-[#111111] bg-white text-[#111111] hover:bg-[#F5F5F5]'
        }`}
      >
        {isPlaying ? (
          <Pause className="w-3.5 h-3.5 fill-current" />
        ) : (
          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
        )}
      </button>

      <button
        type="button"
        onClick={onNext}
        disabled={disabled}
        aria-label="Next look"
        className="w-9 h-9 rounded-full border border-[#DCDCDC] bg-white flex items-center justify-center text-[#111111] hover:border-[#111111] disabled:opacity-35 disabled:pointer-events-none transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};
