import React, { useState, useEffect } from 'react';
import LiveView from './views/LiveView';
import DesignView from './views/DesignView';
import Header from './components/Header';
import { SnowflakeIcon } from './components/Icons';
import SettingsModal from './components/SettingsModal';
import useToast from './components/Toast';

type View = 'live' | 'design';

const App: React.FC = () => {
  const [view, setView] = useState<View>('live');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [wledIp, setWledIp] = useState(() => localStorage.getItem('wledIp') || '');
  const [dmxIp, setDmxIp] = useState(() => localStorage.getItem('dmxIp') || '');
  const { Toast, showToast } = useToast();

  useEffect(() => {
    if (view === 'live' && !wledIp) {
      setIsSettingsOpen(true);
      showToast('Please configure your WLED IP address to begin.', 'info');
    }
  }, [view, wledIp, showToast]);

  const handleSaveSettings = (settings: { wledIp: string; dmxIp: string }) => {
    setWledIp(settings.wledIp);
    setDmxIp(settings.dmxIp);
    localStorage.setItem('wledIp', settings.wledIp);
    localStorage.setItem('dmxIp', settings.dmxIp);
    showToast('Settings saved!', 'success');
  };

  return (
    <div className="min-h-screen bg-night-dark text-snow-white font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <Toast />
      <SettingsModal 
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          onSave={handleSaveSettings}
          initialWledIp={wledIp}
          initialDmxIp={dmxIp}
      />
      <div className="w-full max-w-4xl mx-auto">
        <Header onSettingsClick={() => setIsSettingsOpen(true)} />
        
        {/* View Switcher */}
        <div className="flex justify-center my-6 bg-night-light p-1 rounded-lg">
          <button
            onClick={() => setView('live')}
            className={`px-6 py-2 rounded-md transition-colors w-1/2 font-semibold ${view === 'live' ? 'bg-christmas-gold text-night-dark' : 'text-gray-300 hover:bg-slate-700'}`}
          >
            Live Control
          </button>
          <button
            onClick={() => setView('design')}
            className={`px-6 py-2 rounded-md transition-colors w-1/2 font-semibold ${view === 'design' ? 'bg-christmas-gold text-night-dark' : 'text-gray-300 hover:bg-slate-700'}`}
          >
            Design Studio
          </button>
        </div>

        {view === 'live' ? <LiveView wledIp={wledIp} dmxIp={dmxIp} showToast={showToast} /> : <DesignView />}

        <footer className="text-center mt-12 text-gray-500 text-sm">
          <p>Happy Holidays <SnowflakeIcon className="w-4 h-4 inline-block -mt-1"/> </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
