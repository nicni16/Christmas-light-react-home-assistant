
import React from 'react';

interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

const Slider: React.FC<SliderProps> = ({ value, onChange, disabled = false }) => {
  const progress = (value / 100) * 100;
  
  return (
    <div className="w-full">
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer disabled:cursor-not-allowed group"
        style={{
            background: `linear-gradient(to right, #ffb81c ${progress}%, #475569 ${progress}%)`
        }}
      />
    </div>
  );
};

export default Slider;
