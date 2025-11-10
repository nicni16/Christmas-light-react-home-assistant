import React, { useState, useEffect } from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (espIp: string, dmxIp: string) => void;
  currentEspIp: string | null;
  currentDmxIp: string | null;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, currentEspIp, currentDmxIp }) => {
  const [espIp, setEspIp] = useState('');
  const [dmxIp, setDmxIp] = useState('');

  useEffect(() => {
    setEspIp(currentEspIp || '');
    setDmxIp(currentDmxIp || '');
  }, [currentEspIp, currentDmxIp, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(espIp, dmxIp);
  };
  
  const webhookUrl = `http://${window.location.hostname}:3001/api/trigger`;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div 
        className="bg-night-light p-6 rounded-xl shadow-2xl w-full max-w-md"
        onClick={e => e.stopPropagation()}
      >
        <h2 id="settings-title" className="text-xl font-bold text-snow-white mb-4">Device Settings</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="esp-ip-address" className="block text-sm font-medium text-gray-300 mb-1">
              WLED (ESP32) IP Address
            </label>
            <input
              type="text"
              id="esp-ip-address"
              value={espIp}
              onChange={(e) => setEspIp(e.target.value)}
              placeholder="e.g., 192.168.1.123"
              className="w-full bg-slate-700 border border-slate-600 text-snow-white rounded-md px-3 py-2 focus:ring-2 focus:ring-christmas-gold focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="dmx-ip-address" className="block text-sm font-medium text-gray-300 mb-1">
              DMX Gateway IP Address
            </label>
            <input
              type="text"
              id="dmx-ip-address"
              value={dmxIp}
              onChange={(e) => setDmxIp(e.target.value)}
              placeholder="e.g., 192.168.1.124"
              className="w-full bg-slate-700 border border-slate-600 text-snow-white rounded-md px-3 py-2 focus:ring-2 focus:ring-christmas-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 border-t border-slate-600 pt-4">
            <h3 className="text-lg font-semibold text-snow-white mb-2">Home Assistant Integration</h3>
            <p className="text-sm text-gray-400 mb-2">
                Use the following URL in your Home Assistant automations (e.g., with `rest_command`) to trigger sequences you create in the Design Studio.
            </p>
            <input
                type="text"
                readOnly
                value={webhookUrl}
                className="w-full bg-slate-800 border border-slate-600 text-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <p className="text-xs text-gray-500 mt-2">
                Send a POST request with a JSON body like: <code className="bg-slate-800 p-1 rounded">{`{ "triggerId": "your_trigger_name" }`}</code>
            </p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md text-snow-white bg-slate-600 hover:bg-slate-500 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-md text-night-dark bg-christmas-gold hover:bg-yellow-400 transition-colors font-semibold"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
