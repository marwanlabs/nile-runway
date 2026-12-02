import React from 'react';
import { Audience, Occasion } from '../types/runway';

interface FilterBarProps {
  audience: Audience;
  occasion: Occasion;
  onAudienceChange: (value: Audience) => void;
  onOccasionChange: (value: Occasion) => void;
}

const AUDIENCE_OPTIONS: { value: Audience; label: string }[] = [
  { value: 'everyone', label: 'Everyone' },
  { value: 'men', label: 'Men' },
  { value: 'boys', label: 'Boys' },
  { value: 'girls', label: 'Girls' },
];

const OCCASION_OPTIONS: { value: Occasion; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'tailored', label: 'Tailored' },
  { value: 'occasion', label: 'Occasion' },
  { value: 'evening', label: 'Evening' },
  { value: 'casual', label: 'Casual' },
];

export const FilterBar: React.FC<FilterBarProps> = ({
  audience,
  occasion,
  onAudienceChange,
  onOccasionChange,
}) => {
  return (
    <div className="fixed bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-30 max-w-[94vw]">
      <div className="flex items-center gap-1 md:gap-1.5 bg-white/95 backdrop-blur-md rounded-full px-2 py-1.5 shadow-pill border border-[#EFEFEF] overflow-x-auto no-scrollbar">
        {/* Audience Group */}
        <div className="flex items-center gap-0.5">
          {AUDIENCE_OPTIONS.map((opt) => {
            const active = audience === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onAudienceChange(opt.value)}
                className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#111111] text-white'
                    : 'text-[#555555] hover:text-[#111111]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Subtle divider */}
        <div className="h-4 w-px bg-[#E5E5E5] mx-1 shrink-0" />

        {/* Occasion Group */}
        <div className="flex items-center gap-0.5">
          {OCCASION_OPTIONS.map((opt) => {
            const active = occasion === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onOccasionChange(opt.value)}
                className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#111111] text-white'
                    : 'text-[#555555] hover:text-[#111111]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
