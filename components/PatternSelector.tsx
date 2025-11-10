// Fix: Creating the PatternSelector component.
import React from 'react';
import { PATTERNS, Pattern, CustomLedPattern } from '../types';

interface PatternSelectorProps {
  selectedPattern: Pattern | string;
  onChange: (pattern: Pattern | string) => void;
  disabled?: boolean;
  customPatterns?: CustomLedPattern[];
}

const PatternSelector: React.FC<PatternSelectorProps> = ({ selectedPattern, onChange, disabled, customPatterns = [] }) => {
  return (
    <div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {PATTERNS.map(pattern => (
            <button
              key={pattern}
              type="button"
              onClick={() => onChange(pattern)}
              disabled={disabled}
              className={`px-4 py-3 rounded-lg text-center font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed capitalize ${selectedPattern === pattern ? 'bg-christmas-gold text-night-dark' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'}`}
            >
              {pattern}
            </button>
          ))}
        </div>
        {customPatterns.length > 0 && (
            <>
                <div className="mt-4 pt-4 border-t border-slate-600">
                    <h3 className="text-sm font-semibold text-gray-400 mb-2">Custom Patterns</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {customPatterns.map(pattern => (
                        <button
                            key={pattern.id}
                            type="button"
                            onClick={() => onChange(pattern.id)}
                            disabled={disabled}
                            className={`px-4 py-3 rounded-lg text-center font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed truncate ${selectedPattern === pattern.id ? 'bg-christmas-gold text-night-dark' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'}`}
                        >
                            {pattern.name}
                        </button>
                    ))}
                </div>
            </>
        )}
    </div>
  );
};

export default PatternSelector;
