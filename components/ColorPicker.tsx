// Fix: Creating the ColorPicker component.
import React from 'react';
import { PRESET_COLORS } from '../constants/colors';

interface ColorPickerProps {
  selectedColor: string;
  onChange: (color: string) => void;
  disabled?: boolean;
}

const ColorPicker: React.FC<ColorPickerProps> = ({ selectedColor, onChange, disabled }) => {
  return (
    <div className="flex flex-wrap gap-3">
      {PRESET_COLORS.map(color => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          disabled={disabled}
          className={`w-10 h-10 rounded-full transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-night-light focus:ring-christmas-gold disabled:opacity-50 disabled:cursor-not-allowed ${selectedColor === color ? 'ring-2 ring-offset-2 ring-offset-night-light ring-snow-white' : ''}`}
          style={{ backgroundColor: color }}
          aria-label={`Select color ${color}`}
        />
      ))}
    </div>
  );
};

export default ColorPicker;
