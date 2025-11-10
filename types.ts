// Fix: Populating types.ts with necessary type definitions.
export interface LightState {
  isOn: boolean;
  brightness: number; // 0-100
  color: string; // hex color string, e.g., '#ff0000'
  pattern: Pattern | string; // Built-in pattern name or custom pattern ID
}

export const PATTERNS = ['solid', 'fade', 'strobe', 'rainbow', 'twinkle'] as const;
export type Pattern = typeof PATTERNS[number];

export interface LedFrame {
  colors: string[]; // Array of hex color strings, one for each LED
  duration: number; // Duration in milliseconds
}

export interface CustomLedPattern {
  id: string; // Unique ID, e.g., timestamp
  name: string;
  rows: number;
  cols: number;
  frames: LedFrame[];
}

export interface DmxEffect {
  id: string;
  label: string;
  channel: number;
  duration: number; // in ms
}