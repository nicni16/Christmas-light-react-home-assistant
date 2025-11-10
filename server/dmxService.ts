// This service is intended for server-side operations if needed.
// It uses native fetch, which is available in modern Node.js versions.

const API_TIMEOUT = 3000;

interface DmxPayload {
    universe: number;
    channels: { [key: number]: number };
}

const fetchWithTimeout = async (resource: RequestInfo, options: RequestInit = {}) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), API_TIMEOUT);
    
    // Node.js fetch requires the signal to be cast to AbortSignal
    const response = await fetch(resource, {
        ...options,
        signal: controller.signal as AbortSignal,
    });
    
    clearTimeout(id);
    return response;
};

const sendDmxCommand = async (ip: string, payload: DmxPayload): Promise<void> => {
    console.log(`Sending DMX command from server to ${ip}:`, JSON.stringify(payload));
    
    const response = await fetchWithTimeout(`http://${ip}/api/dmx`, { // Assumed API endpoint
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        throw new Error(`Failed to send DMX command. Status: ${response.status}`);
    }
};

/**
 * Sets a DMX channel to a specific value.
 * @param ip The IP address of the DMX gateway.
 * @param channel The channel to control.
 * @param value The value to set (0-255).
 * @param universe The DMX universe (defaults to 1).
 */
export const setDmxChannel = async (ip: string, channel: number, value: number, universe: number = 1): Promise<void> => {
    await sendDmxCommand(ip, {
        universe,
        channels: { [channel]: value }
    });
};

/**
 * Triggers a DMX effect for a set duration by turning it on, waiting, then turning it off.
 * @param ip The IP address of the DMX gateway.
 * @param channel The channel to control.
 * @param duration The duration in milliseconds.
 */
export const triggerDmxEffect = async (ip: string, channel: number, duration: number): Promise<void> => {
  try {
    await setDmxChannel(ip, channel, 255);
    await new Promise(resolve => setTimeout(resolve, duration));
  } finally {
    await setDmxChannel(ip, channel, 0);
  }
};
