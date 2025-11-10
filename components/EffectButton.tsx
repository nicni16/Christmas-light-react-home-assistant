import React from 'react';
import { DmxEffect } from '../types';
import { ZapIcon, SmokeIcon, SunIcon } from './Icons';

interface EffectButtonProps {
  effect: DmxEffect;
  onClick: (effectId: string) => void;
  isLoading: boolean;
}

const iconMap: { [key: string]: React.FC<{className?: string}> } = {
    'strobe': ZapIcon,
    'smoke': SmokeIcon,
    'warm-glow': SunIcon,
};

const EffectButton: React.FC<EffectButtonProps> = ({ effect, onClick, isLoading }) => {
  const Icon = iconMap[effect.id] || ZapIcon;
  const isDisabled = isLoading;

  return (
    <button
      type="button"
      onClick={() => onClick(effect.id)}
      disabled={isDisabled}
      className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-slate-700 text-gray-300 hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-28 h-28 text-center"
    >
      {isLoading ? (
        <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : (
        <Icon className="w-8 h-8" />
      )}
      <span className="text-sm font-semibold">{effect.label}</span>
    </button>
  );
};

export default EffectButton;
