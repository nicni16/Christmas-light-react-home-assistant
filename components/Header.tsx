import React from 'react';
import { SnowflakeIcon, SettingsIcon } from './Icons';

interface HeaderProps {
    onSettingsClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onSettingsClick }) => {
  return (
    <header className="text-center relative">
        <div className="flex items-center justify-center gap-3">
            <SnowflakeIcon className="w-8 h-8 text-christmas-gold" />
            <h1 className="text-3xl sm:text-4xl font-bold text-snow-white tracking-wide">
                Light Controller
            </h1>
        </div>
      <p className="text-gray-400 mt-2">Your festive lighting command center</p>
      <button 
        onClick={onSettingsClick}
        className="absolute top-0 right-0 p-2 text-gray-400 hover:text-snow-white transition-colors duration-200"
        aria-label="Open settings"
      >
        <SettingsIcon className="w-7 h-7" />
      </button>
    </header>
  );
};

export default Header;
