// Fix: Implementing the LiveView component as it was missing.
import React, { useState, useEffect, useCallback, useRef } from 'react';
import PowerButton from '../components/PowerButton';
import ControlCard from '../components/ControlCard';
import Slider from '../components/Slider';
import ColorPicker from '../components/ColorPicker';
import PatternSelector from '../components/PatternSelector';
import EffectButton from '../components/EffectButton';
import SettingsModal from '../components/SettingsModal';
import { SunIcon, ZapIcon, SmokeIcon } from '../components/Icons';
import { LightState, Pattern, CustomLedPattern, PATTERNS } from '../types';
import * as lightService from '../services/lightService';
import { triggerDmxEffect } from '../services/dmxService';
import useToast from '../components/Toast';

const WLED_PATTERNS: Record<Pattern, number> = {
  solid: 0,
  fade: 4,
  strobe: 1,
  rainbow: 9,
  twinkle: 5,
};

const DMX_EFFECTS = [
  { id: 'strobe', label: 'Strobe', channel: 1, duration: 1000, icon: <ZapIcon className="w-8 h-8"/> },
  { id: 'smoke', label: 'Smoke', channel: 2, duration: 3000, icon: <SmokeIcon className="w-8 h-8"/> },
];

const LiveView: React.FC = () => {
  const [lightState, setLightState] = useState<LightState>({
    isOn: false,
    brightness: 80,
    color: '#c8102e',
    pattern: 'solid',
  });
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [espIp, setEspIp] = useState<string | null>(localStorage.getItem('espIp'));
  const [dmxIp, setDmxIp] = useState<string | null>(localStorage.getItem('dmxIp'));
  const { Toast, showToast } = useToast();
  const [customPatterns, setCustomPatterns] = useState<CustomLedPattern[]>([]);
  const animationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const savedPatterns = localStorage.getItem('customPatterns');
    if (savedPatterns) {
      setCustomPatterns(JSON.parse(savedPatterns));
    }
  }, []);

  const stopCustomAnimation = () => {
    if (animationIntervalRef.current) {
      clearInterval(animationIntervalRef.current);
      animationIntervalRef.current = null;
    }
  };

  const handleApiCall = useCallback(async <T extends any[]>(
    id: string,
    apiCall: (...args: T) => Promise<void>,
    ...args: T
  ) => {
    setIsLoading(prev => ({ ...prev, [id]: true }));
    try {
      await apiCall(...args);
    } catch (error) {
      console.error(`Error with ${id}:`, error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      showToast(`Error: ${errorMessage}`, 'error');
      if (!localStorage.getItem('espIp')) {
        setIsSettingsOpen(true);
      }
    } finally {
      setIsLoading(prev => ({ ...prev, [id]: false }));
    }
  }, [showToast]);
  
  useEffect(() => {
    if (!espIp) {
      setIsSettingsOpen(true);
    }
  }, [espIp]);
  
  const updateLightState = <K extends keyof LightState>(key: K, value: LightState[K]) => {
    setLightState(prev => ({ ...prev, [key]: value }));
  };

  const handlePowerChange = (isOn: boolean) => {
    if (!espIp) return;
    stopCustomAnimation();
    updateLightState('isOn', isOn);
    handleApiCall('power', lightService.setPower, espIp, isOn);
  };

  const handleBrightnessChange = (brightness: number) => {
    if (!espIp) return;
    updateLightState('brightness', brightness);
    handleApiCall('brightness', lightService.setBrightness, espIp, brightness);
  };

  const handleColorChange = (color: string) => {
    if (!espIp) return;
    stopCustomAnimation();
    updateLightState('pattern', 'solid'); // Switch to solid when a color is picked
    updateLightState('color', color);
    handleApiCall('color', lightService.setColor, espIp, color);
  };

  const handlePatternChange = (patternId: Pattern | string) => {
    if (!espIp) return;
    stopCustomAnimation();
    updateLightState('pattern', patternId);

    const isBuiltIn = PATTERNS.includes(patternId as Pattern);

    if (isBuiltIn) {
      handleApiCall('pattern', lightService.setPattern, espIp, WLED_PATTERNS[patternId as Pattern]);
    } else {
      // It's a custom pattern
      const customPattern = customPatterns.find(p => p.id === patternId);
      if (customPattern && customPattern.frames.length > 0) {
        let frameIndex = 0;
        const playNextFrame = () => {
          if (!animationIntervalRef.current) return; // Stop if animation was cancelled
          const frame = customPattern.frames[frameIndex];
          lightService.playCustomPatternFrame(espIp, frame).catch(console.error);
          frameIndex = (frameIndex + 1) % customPattern.frames.length;
          // Schedule the next frame
          animationIntervalRef.current = setTimeout(playNextFrame, frame.duration);
        };
        // Use setTimeout for first frame to allow interval to be set
        animationIntervalRef.current = setTimeout(playNextFrame, 0);
      }
    }
  };


  const handleDmxEffect = (channel: number, duration: number) => {
    if (!dmxIp) return;
    handleApiCall(`dmx-${channel}`, triggerDmxEffect, dmxIp, channel, duration);
  };

  const handleSaveSettings = (newEspIp: string, newDmxIp: string) => {
    localStorage.setItem('espIp', newEspIp);
    localStorage.setItem('dmxIp', newDmxIp);
    setEspIp(newEspIp);
    setDmxIp(newDmxIp);
    setIsSettingsOpen(false);
    showToast('Settings saved successfully!', 'success');
  };

  return (
    <>
      <Toast />
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        onSave={handleSaveSettings}
        currentEspIp={espIp}
        currentDmxIp={dmxIp}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col items-center justify-center space-y-4">
          <PowerButton 
            isOn={lightState.isOn} 
            onChange={handlePowerChange} 
            isLoading={!!isLoading['power']} 
          />
           <div className="grid grid-cols-2 gap-4">
              {DMX_EFFECTS.map(effect => (
                  <EffectButton 
                      key={effect.id}
                      label={effect.label}
                      icon={effect.icon}
                      onClick={() => handleDmxEffect(effect.channel, effect.duration)}
                      isLoading={!!isLoading[`dmx-${effect.channel}`]}
                      disabled={!dmxIp || isLoading[`dmx-${effect.channel}`]}
                  />
              ))}
           </div>
        </div>
        <div className="space-y-6">
          <ControlCard title="Brightness">
            <div className="flex items-center gap-4">
              <SunIcon className="w-6 h-6 text-gray-400" />
              <Slider value={lightState.brightness} onChange={handleBrightnessChange} disabled={!lightState.isOn || !!isLoading['brightness']} />
            </div>
          </ControlCard>
          <ControlCard title="Color">
            <ColorPicker selectedColor={lightState.color} onChange={handleColorChange} disabled={!lightState.isOn || !!isLoading['color']} />
          </ControlCard>
          <ControlCard title="Pattern">
            <PatternSelector 
              selectedPattern={lightState.pattern} 
              onChange={handlePatternChange} 
              disabled={!lightState.isOn || !!isLoading['pattern']} 
              customPatterns={customPatterns}
            />
          </ControlCard>
        </div>
      </div>
    </>
  );
};

export default LiveView;
