
import React from 'react';

interface PowerButtonProps {
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  isLoading: boolean;
}

const PowerIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12 4.5a.75.75 0 0 1 .75.75v6a.75.75 0 0 1-1.5 0V5.25A.75.75 0 0 1 12 4.5Z" clipRule="evenodd" />
        <path d="M8.283 6.973c.63.344 1.18.78 1.648 1.296a.75.75 0 0 1-1.036 1.082A6.732 6.732 0 0 0 8.04 8.718a7.5 7.5 0 0 0-2.22 6.443c.63.344 1.18.78 1.648 1.296a.75.75 0 1 1-1.036 1.082 6.732 6.732 0 0 0-2.384-2.137 9.215 9.215 0 0 1-.606-3.685c.345-1.16.884-2.238 1.58-3.185a.75.75 0 0 1 1.28.74Z" />
        <path d="M15.717 6.973a.75.75 0 0 1 1.28-.74 9.175 9.175 0 0 1 1.58 3.185 9.215 9.215 0 0 1-.606 3.685 6.732 6.732 0 0 0-2.384 2.137.75.75 0 1 1-1.036-1.082 4.733 4.733 0 0 1 1.648-1.296A7.5 7.5 0 0 0 13.8 8.718a6.732 6.732 0 0 0-.852-1.37.75.75 0 0 1 1.036-1.082c.468.516 1.018.952 1.648 1.296Z" />
    </svg>
);

const PowerButton: React.FC<PowerButtonProps> = ({ isOn, onChange, isLoading }) => {
  const baseClasses = 'relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out focus:outline-none focus:ring-4';
  const onClasses = 'bg-christmas-gold text-night-dark shadow-glow-gold focus:ring-christmas-gold/50';
  const offClasses = 'bg-night-light text-gray-400 focus:ring-gray-500/50';
  
  return (
    <button
      type="button"
      onClick={() => onChange(!isOn)}
      disabled={isLoading}
      className={`${baseClasses} ${isOn ? onClasses : offClasses}`}
      aria-pressed={isOn}
    >
        {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full">
                <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            </div>
        )}
      <PowerIcon className="w-12 h-12" />
    </button>
  );
};

export default PowerButton;
