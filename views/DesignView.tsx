import React, { useState, useEffect } from 'react';
import ControlCard from '../components/ControlCard';
import LedPatternEditor from '../components/LedPatternEditor';
import { CustomLedPattern } from '../types';

const DesignView: React.FC = () => {
  const [patterns, setPatterns] = useState<CustomLedPattern[]>([]);
  const [editingPattern, setEditingPattern] = useState<CustomLedPattern | null>(null);

  useEffect(() => {
    const savedPatterns = localStorage.getItem('customPatterns');
    if (savedPatterns) {
      setPatterns(JSON.parse(savedPatterns));
    }
  }, []);

  const savePatterns = (updatedPatterns: CustomLedPattern[]) => {
    setPatterns(updatedPatterns);
    localStorage.setItem('customPatterns', JSON.stringify(updatedPatterns));
  };

  const handleCreateNew = () => {
    const newPattern: CustomLedPattern = {
      id: Date.now().toString(),
      name: 'New Pattern',
      rows: 5,
      cols: 10,
      frames: [{
        duration: 100,
        colors: Array(5 * 10).fill('#000000'), // Default to off
      }],
    };
    setEditingPattern(newPattern);
  };

  const handleEdit = (pattern: CustomLedPattern) => {
    setEditingPattern(pattern);
  };

  const handleDelete = (patternId: string) => {
    if (window.confirm("Are you sure you want to delete this pattern?")) {
        const updatedPatterns = patterns.filter(p => p.id !== patternId);
        savePatterns(updatedPatterns);
    }
  };

  const handleSave = (patternToSave: CustomLedPattern) => {
    const existing = patterns.find(p => p.id === patternToSave.id);
    let updatedPatterns;
    if (existing) {
      updatedPatterns = patterns.map(p => p.id === patternToSave.id ? patternToSave : p);
    } else {
      updatedPatterns = [...patterns, patternToSave];
    }
    savePatterns(updatedPatterns);
    setEditingPattern(null);
  };

  if (editingPattern) {
    return (
      <LedPatternEditor 
        pattern={editingPattern} 
        onSave={handleSave}
        onCancel={() => setEditingPattern(null)}
      />
    );
  }

  return (
    <ControlCard title="My Custom Patterns">
      <div className="space-y-4">
        {patterns.length === 0 ? (
          <p className="text-center text-gray-400 py-4">No custom patterns yet. Create one!</p>
        ) : (
          patterns.map(pattern => (
            <div key={pattern.id} className="bg-slate-700 p-3 rounded-lg flex justify-between items-center">
              <div>
                <p className="font-semibold text-snow-white">{pattern.name}</p>
                <p className="text-xs text-gray-400">{pattern.rows}x{pattern.cols} LEDs, {pattern.frames.length} frames</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleEdit(pattern)}
                  className="px-4 py-2 text-sm font-semibold rounded-md text-night-dark bg-christmas-gold hover:bg-yellow-400 transition-colors"
                >
                  Edit
                </button>
                <button 
                  onClick={() => handleDelete(pattern.id)}
                  className="px-4 py-2 text-sm font-semibold rounded-md text-snow-white bg-christmas-red hover:bg-red-500 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
        <div className="pt-4">
          <button 
            onClick={handleCreateNew}
            className="w-full px-4 py-3 rounded-lg text-center font-semibold transition-colors bg-christmas-green text-snow-white hover:bg-green-500"
          >
            Create New Pattern
          </button>
        </div>
      </div>
    </ControlCard>
  );
};

export default DesignView;