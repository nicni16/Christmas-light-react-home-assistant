import React, { useState } from 'react';
import LiveView from './views/LiveView';
import DesignView from './views/DesignView';
import Header from './components/Header';
import { SnowflakeIcon } from './components/Icons';

type View = 'live' | 'design';

const App: React.FC = () => {
  const [view, setView] = useState<View>('live');

  return (
    <div className="min-h-screen bg-night-dark text-snow-white font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <Header onSettingsClick={() => { /* This will be handled within LiveView */ }} />
        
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

        {view === 'live' ? <LiveView /> : <DesignView />}

        <footer className="text-center mt-12 text-gray-500 text-sm">
          <p>Happy Holidays <SnowflakeIcon className="w-4 h-4 inline-block -mt-1"/> </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
