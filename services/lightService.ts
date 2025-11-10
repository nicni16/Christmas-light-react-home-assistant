// Fix: Implementing lightService.ts for WLED control.
import { LedFrame } from '../types';

const API_TIMEOUT = 3000;

const fetchWithTimeout = async (resource: RequestInfo, options: RequestInit = {}) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), API_TIMEOUT);
    const response = await fetch(resource, {
        ...options,
        signal: controller.signal,
    });
    clearTimeout(id);
    return response;
};

const sendWledCommand = async (ip: string, payload: object): Promise<void> => {
    console.log(`Sending WLED command to ${ip}:`, JSON.stringify(payload));
    
    const response = await fetchWithTimeout(`http://${ip}/json/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to send WLED command. Status: ${response.status}. Body: ${errorText}`);
    }
};

export const setPower = async (ip: string, isOn: boolean): Promise<void> => {
    await sendWledCommand(ip, { on: isOn });
};

export const setBrightness = async (ip: string, brightness: number): Promise<void> => {
    // WLED brightness is 0-255
    const val = Math.round((brightness / 100) * 255);
    await sendWledCommand(ip, { bri: val });
};

export const setColor = async (ip: string, color: string): Promise<void> => {
    // color is hex, e.g., #RRGGBB
    const hex = color.substring(1); // remove #
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    await sendWledCommand(ip, { seg: [{ col: [[r, g, b]] }] });
};

export const setPattern = async (ip: string, patternId: number): Promise<void> => {
  await sendWledCommand(ip, { seg: [{ fx: patternId }] });
};

export const playCustomPatternFrame = async (ip: string, frame: LedFrame): Promise<void> => {
    // Construct the payload for setting individual LEDs
    // Format: [index, hex, index, hex, ...]
    const individualLedData = frame.colors.flatMap((color, index) => [index, color.substring(1)]);
    const payload = {
        seg: [{
            i: individualLedData
        }]
    };
    await sendWledCommand(ip, payload);
};
