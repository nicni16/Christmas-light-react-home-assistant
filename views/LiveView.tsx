import React, { useState, useEffect, useCallback, useRef } from 'react';
import ControlCard from '../components/ControlCard';
import PowerButton from '../components/PowerButton';
import Slider from '../components/Slider';
import ColorPicker from '../components/ColorPicker';
import PatternSelector from '../components/PatternSelector';
import EffectButton from '../components/EffectButton';
import { LightState, CustomLedPattern, DmxEffect, PATTERNS, Pattern } from '../types';
import * as lightService from '../services/lightService';
import * as dmxService from '../services/dmxService';
import { PRESET_COLORS } from '../constants/colors';

// WLED effect IDs. A subset for demo purposes.
// Full list: https://kno.wled.ge/features/effects/
const WLED_PATTERNS: { [key in Pattern]: number } = {
    'solid': 0,
    'fade': 3,
    'strobe': 5,
    'rainbow': 9,
    'twinkle': 15,
};

const DMX_EFFECTS: DmxEffect[] = [
    { id: 'strobe', label: 'Strobe', channel: 1, duration: 1000 },
    { id: 'smoke', label: 'Smoke', channel: 5, duration: 3000 },
    { id: 'warm-glow', label: 'Warm Glow', channel: 8, duration: 5000 },
];

interface LiveViewProps {
  wledIp: string;
  dmxIp: string;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const LiveView: React.FC<LiveViewProps> = ({ wledIp, dmxIp, showToast }) => {
    const [lightState, setLightState] = useState<LightState>({
        isOn: false,
        brightness: 50,
        color: PRESET_COLORS[0],
        pattern: 'solid',
    });
    const [customPatterns, setCustomPatterns] = useState<CustomLedPattern[]>([]);
    const [isLoading, setIsLoading] = useState<{ [key: string]: boolean }>({});
    const debounceTimer = useRef<number | null>(null);
    const customPatternInterval = useRef<number | null>(null);

    useEffect(() => {
        const savedPatterns = localStorage.getItem('customPatterns');
        if (savedPatterns) {
            setCustomPatterns(JSON.parse(savedPatterns));
        }
    }, []);

    const stopCustomPattern = useCallback(() => {
        if (customPatternInterval.current) {
            clearTimeout(customPatternInterval.current);
            customPatternInterval.current = null;
        }
    }, []);

    const playCustomPattern = useCallback((pattern: CustomLedPattern) => {
        stopCustomPattern();
        if (!wledIp) return;

        let frameIndex = 0;
        const playNextFrame = () => {
            if (pattern.frames.length === 0) {
                stopCustomPattern();
                return;
            }
            const frame = pattern.frames[frameIndex];
            lightService.playCustomPatternFrame(wledIp, frame).catch(err => {
                showToast(`Error playing pattern: ${err.message}`, 'error');
                stopCustomPattern();
            });
            frameIndex = (frameIndex + 1) % pattern.frames.length;
            
            customPatternInterval.current = window.setTimeout(playNextFrame, frame.duration);
        };
        playNextFrame();

    }, [wledIp, showToast, stopCustomPattern]);

    const sendCommand = async (commandName: string, commandFn: () => Promise<void>) => {
        if (!wledIp) {
            showToast('WLED IP address is not set. Please check settings.', 'error');
            return;
        }
        setIsLoading(prev => ({ ...prev, [commandName]: true }));
        try {
            await commandFn();
        } catch (error) {
            const message = error instanceof Error ? error.message : 'An unknown error occurred';
            showToast(`Error: ${message}`, 'error');
        } finally {
            setIsLoading(prev => ({ ...prev, [commandName]: false }));
        }
    };

    const handleSetPower = async (isOn: boolean) => {
        stopCustomPattern();
        await sendCommand('power', () => lightService.setPower(wledIp, isOn));
        setLightState(prev => ({ ...prev, isOn }));
    };

    const handleSetBrightness = (value: number) => {
        setLightState(prev => ({ ...prev, brightness: value }));
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        debounceTimer.current = window.setTimeout(() => {
            sendCommand('brightness', () => lightService.setBrightness(wledIp, value));
        }, 200);
    };

    const handleSetColor = async (color: string) => {
        stopCustomPattern();
        setLightState(prev => ({ ...prev, color, pattern: 'solid' }));
        await sendCommand('color', async () => {
            await lightService.setPattern(wledIp, WLED_PATTERNS['solid']);
            await lightService.setColor(wledIp, color);
        });
    };
    
    const handleSetPattern = async (pattern: Pattern | string) => {
        stopCustomPattern();
        setLightState(prev => ({ ...prev, pattern }));

        const isBuiltIn = PATTERNS.includes(pattern as Pattern);
        if (isBuiltIn) {
            const patternId = WLED_PATTERNS[pattern as Pattern];
            await sendCommand('pattern', () => lightService.setPattern(wledIp, patternId));
        } else {
            const customPattern = customPatterns.find(p => p.id === pattern);
            if (customPattern) {
                playCustomPattern(customPattern);
            }
        }
    };

    const handleTriggerDmx = async (effectId: string) => {
        if (!dmxIp) {
            showToast('DMX Gateway IP is not set. Please check settings.', 'error');
            return;
        }
        const effect = DMX_EFFECTS.find(e => e.id === effectId);
        if (!effect) return;

        setIsLoading(prev => ({ ...prev, [effectId]: true }));
        try {
            await dmxService.triggerDmxEffect(dmxIp, effect.channel, effect.duration);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'An unknown error occurred';
            showToast(`DMX Error: ${message}`, 'error');
        } finally {
            setIsLoading(prev => ({ ...prev, [effectId]: false }));
        }
    };

    const isLightDisabled = !lightState.isOn || isLoading['power'];

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-center">
                <PowerButton 
                    isOn={lightState.isOn}
                    onChange={handleSetPower}
                    isLoading={isLoading['power']}
                />
            </div>

            <ControlCard title="Brightness">
                <Slider 
                    value={lightState.brightness}
                    onChange={handleSetBrightness}
                    disabled={isLightDisabled}
                />
            </ControlCard>

            <ControlCard title="Color">
                <ColorPicker 
                    selectedColor={lightState.color}
                    onChange={handleSetColor}
                    disabled={isLightDisabled}
                />
            </ControlCard>
            
            <ControlCard title="Patterns">
                <PatternSelector 
                    selectedPattern={lightState.pattern}
                    onChange={handleSetPattern}
                    disabled={isLightDisabled}
                    customPatterns={customPatterns}
                />
            </ControlCard>

            {dmxIp && (
                <ControlCard title="DMX Effects">
                    <div className="flex flex-wrap gap-4 justify-center sm:justify-start">
                        {DMX_EFFECTS.map(effect => (
                           <EffectButton 
                                key={effect.id}
                                effect={effect}
                                onClick={() => handleTriggerDmx(effect.id)}
                                isLoading={isLoading[effect.id]}
                           />
                        ))}
                    </div>
                </ControlCard>
            )}
        </div>
    );
};

export default LiveView;
