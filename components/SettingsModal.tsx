import React, { useState, useEffect } from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: { wledIp: string; dmxIp: string }) => void;
  initialWledIp: string;
  initialDmxIp: string;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, initialWledIp, initialDmxIp }) => {
  const [wledIp, setWledIp] = useState(initialWledIp);
  const [dmxIp, setDmxIp] = useState(initialDmxIp);

  useEffect(() => {
    setWledIp(initialWledIp);
    setDmxIp(initialDmxIp);
  }, [initialWledIp, initialDmxIp, isOpen]);

  const handleSave = () => {
    onSave({ wledIp, dmxIp });
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 animate-fade-in-fast"
        onClick={onClose}
    >
      <div 
        className="bg-night-light rounded-xl shadow-2xl p-6 sm:p-8 w-full max-w-md m-4"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-snow-white mb-4">Settings</h2>
        <p className="text-gray-400 mb-6">Configure the IP addresses for your lighting controllers.</p>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="wled-ip" className="block text-sm font-medium text-gray-300 mb-1">WLED Controller IP</label>
            <input
              type="text"
              id="wled-ip"
              value={wledIp}
              onChange={(e) => setWledIp(e.target.value)}
              placeholder="e.g., 192.168.1.123"
              className="w-full bg-slate-700 border border-slate-600 text-snow-white rounded-md px-3 py-2 focus:ring-2 focus:ring-christmas-gold focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="dmx-ip" className="block text-sm font-medium text-gray-300 mb-1">DMX Gateway IP</label>
            <input
              type="text"
              id="dmx-ip"
              value={dmxIp}
              onChange={(e) => setDmxIp(e.target.value)}
              placeholder="e.g., 192.168.1.124"
              className="w-full bg-slate-700 border border-slate-600 text-snow-white rounded-md px-3 py-2 focus:ring-2 focus:ring-christmas-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-8">
          <button 
            onClick={onClose} 
            className="px-6 py-2 rounded-md text-snow-white bg-slate-600 hover:bg-slate-500 transition-colors font-semibold"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave} 
            className="px-6 py-2 rounded-md text-night-dark bg-christmas-gold hover:bg-yellow-400 transition-colors font-semibold"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
