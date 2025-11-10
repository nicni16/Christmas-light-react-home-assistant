import React from 'react';

interface EffectButtonProps {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  isLoading: boolean;
  disabled?: boolean;
}

const EffectButton: React.FC<EffectButtonProps> = ({ label, icon, onClick, isLoading, disabled = false }) => {
  const baseClasses = 'relative w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all duration-300 ease-in-out focus:outline-none focus:ring-4';
  const activeClasses = 'bg-slate-700 text-gray-300 hover:bg-slate-600 focus:ring-christmas-gold/50';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading || disabled}
      className={`${baseClasses} ${activeClasses}`}
      aria-label={`Trigger ${label} effect`}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full">
          <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      )}
      <div className="flex flex-col items-center justify-center">
        {icon}
        <span className="text-sm font-semibold mt-1">{label}</span>
      </div>
    </button>
  );
};

export default EffectButton;