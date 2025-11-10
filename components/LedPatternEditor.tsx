import React, { useState, useEffect } from 'react';
import { CustomLedPattern, LedFrame } from '../types';
import LedPreview from './LedPreview';
import { PRESET_COLORS } from '../constants/colors';
import ControlCard from './ControlCard';
import useToast from './Toast';
import { EraserIcon } from './Icons';

interface LedPatternEditorProps {
  pattern: CustomLedPattern;
  onSave: (pattern: CustomLedPattern) => void;
  onCancel: () => void;
}

const LedPatternEditor: React.FC<LedPatternEditorProps> = ({ pattern, onSave, onCancel }) => {
  const [editedPattern, setEditedPattern] = useState<CustomLedPattern>(pattern);
  const [activeFrameIndex, setActiveFrameIndex] = useState(0);
  const [activeColor, setActiveColor] = useState(PRESET_COLORS[0]);
  const [isErasing, setIsErasing] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { Toast, showToast } = useToast();

  useEffect(() => {
    setEditedPattern(pattern);
    setActiveFrameIndex(0);
  }, [pattern]);

  const handlePatternPropChange = (key: 'name' | 'rows' | 'cols', value: string | number) => {
    let newPattern = { ...editedPattern, [key]: value };
    
    if (key === 'rows' || key === 'cols') {
        const newRows = key === 'rows' ? Number(value) : newPattern.rows;
        const newCols = key === 'cols' ? Number(value) : newPattern.cols;
        const newLedCount = newRows * newCols;

        if (newLedCount > 0 && newLedCount <= 1500) { // Safety limit
            const updatedFrames = newPattern.frames.map(frame => {
                const newColors = [...frame.colors];
                if (newColors.length < newLedCount) {
                    newColors.push(...Array(newLedCount - newColors.length).fill('#000000'));
                } else {
                    newColors.length = newLedCount;
                }
                return { ...frame, colors: newColors };
            });
            newPattern.frames = updatedFrames;
        }
    }
    setEditedPattern(newPattern);
  };
  
  const handleFramePropChange = (key: keyof LedFrame, value: string | number) => {
    const updatedFrames = [...editedPattern.frames];
    updatedFrames[activeFrameIndex] = { ...updatedFrames[activeFrameIndex], [key]: value };
    setEditedPattern({ ...editedPattern, frames: updatedFrames });
  };

  const handleLedClick = (ledIndex: number) => {
    const updatedFrames = [...editedPattern.frames];
    const newColors = [...updatedFrames[activeFrameIndex].colors];
    newColors[ledIndex] = isErasing ? '#000000' : activeColor;
    updatedFrames[activeFrameIndex] = { ...updatedFrames[activeFrameIndex], colors: newColors };
    setEditedPattern({ ...editedPattern, frames: updatedFrames });
  };
  
  const addFrame = () => {
    const newFrame: LedFrame = {
        duration: 100,
        colors: Array(editedPattern.rows * editedPattern.cols).fill('#000000'),
    };
    const updatedFrames = [...editedPattern.frames, newFrame];
    setEditedPattern({ ...editedPattern, frames: updatedFrames });
    setActiveFrameIndex(updatedFrames.length - 1);
  };
  
  const duplicateFrame = () => {
    const frameToDuplicate = editedPattern.frames[activeFrameIndex];
    const updatedFrames = [
        ...editedPattern.frames.slice(0, activeFrameIndex + 1),
        {...frameToDuplicate},
        ...editedPattern.frames.slice(activeFrameIndex + 1)
    ];
    setEditedPattern({ ...editedPattern, frames: updatedFrames });
    setActiveFrameIndex(activeFrameIndex + 1);
  };
  
  const deleteFrame = () => {
    if (editedPattern.frames.length <= 1) {
        showToast("You cannot delete the last frame.", "error");
        return;
    }
    const updatedFrames = editedPattern.frames.filter((_, index) => index !== activeFrameIndex);
    setEditedPattern({ ...editedPattern, frames: updatedFrames });
    setActiveFrameIndex(Math.max(0, activeFrameIndex - 1));
  };

  const handleGenerateWithAi = async () => {
    if (!aiPrompt) {
        showToast("Please enter a description for the animation.", "error");
        return;
    }
    setIsGenerating(true);
    try {
        const response = await fetch('/api/generate-pattern', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: aiPrompt, rows: editedPattern.rows, cols: editedPattern.cols }),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to generate pattern.');
        }
        const newFrames = await response.json();
        if (newFrames && newFrames.length > 0) {
            setEditedPattern(prev => ({ ...prev, frames: newFrames }));
            setActiveFrameIndex(0);
            showToast("AI generation successful!", "success");
        } else {
            throw new Error("AI returned an empty or invalid pattern.");
        }
    } catch (error) {
        const message = error instanceof Error ? error.message : 'An unknown error occurred.';
        showToast(`AI Generation Error: ${message}`, 'error');
    } finally {
        setIsGenerating(false);
    }
  };


  return (
    <div className="space-y-6 animate-fade-in">
      <Toast />
      <ControlCard title={`Editing: ${editedPattern.name}`}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
               <div className="sm:col-span-1">
                    <label htmlFor="pattern-name" className="block text-sm font-medium text-gray-300 mb-1">Pattern Name</label>
                    <input
                        id="pattern-name"
                        type="text"
                        value={editedPattern.name}
                        onChange={(e) => handlePatternPropChange('name', e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 text-snow-white rounded-md px-3 py-2 focus:ring-2 focus:ring-christmas-gold focus:outline-none"
                    />
               </div>
               <div>
                    <label htmlFor="rows" className="block text-sm font-medium text-gray-300 mb-1">Rows</label>
                    <input
                        id="rows"
                        type="number"
                        value={editedPattern.rows}
                        onChange={(e) => handlePatternPropChange('rows', parseInt(e.target.value, 10) || 1)}
                        min="1" max="50"
                        className="w-full bg-slate-700 border border-slate-600 text-snow-white rounded-md px-3 py-2 focus:ring-2 focus:ring-christmas-gold focus:outline-none"
                    />
               </div>
                <div>
                    <label htmlFor="cols" className="block text-sm font-medium text-gray-300 mb-1">Columns</label>
                    <input
                        id="cols"
                        type="number"
                        value={editedPattern.cols}
                        onChange={(e) => handlePatternPropChange('cols', parseInt(e.target.value, 10) || 1)}
                        min="1" max="50"
                        className="w-full bg-slate-700 border border-slate-600 text-snow-white rounded-md px-3 py-2 focus:ring-2 focus:ring-christmas-gold focus:outline-none"
                    />
               </div>
          </div>
      </ControlCard>

      <ControlCard title="AI Animation Generator">
        <div className="space-y-3">
            <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g., a green and white candy cane stripe moving right"
                rows={2}
                className="w-full bg-slate-700 border border-slate-600 text-snow-white rounded-md px-3 py-2 focus:ring-2 focus:ring-christmas-gold focus:outline-none"
            />
            <button
                onClick={handleGenerateWithAi}
                disabled={isGenerating}
                className="w-full px-4 py-2 rounded-md font-semibold text-night-dark bg-christmas-gold hover:bg-yellow-400 transition-colors disabled:bg-slate-500 disabled:cursor-wait flex items-center justify-center gap-2"
            >
                 {isGenerating && (
                    <svg className="animate-spin h-5 w-5 text-night-dark" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                 )}
                {isGenerating ? 'Generating...' : 'Generate with AI'}
            </button>
        </div>
      </ControlCard>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
            <ControlCard title="Frame Editor">
                <div className="flex items-center justify-between mb-4">
                    <button onClick={() => setActiveFrameIndex(Math.max(0, activeFrameIndex - 1))} className="px-3 py-1 bg-slate-600 rounded-md hover:bg-slate-500">&lt;</button>
                    <span className="font-semibold">Frame {activeFrameIndex + 1} / {editedPattern.frames.length}</span>
                    <button onClick={() => setActiveFrameIndex(Math.min(editedPattern.frames.length - 1, activeFrameIndex + 1))} className="px-3 py-1 bg-slate-600 rounded-md hover:bg-slate-500">&gt;</button>
                </div>
                <div className="bg-night-dark p-2 rounded-md grid gap-1" style={{ gridTemplateColumns: `repeat(${editedPattern.cols}, minmax(0, 1fr))` }}>
                    {editedPattern.frames[activeFrameIndex]?.colors.map((color, i) => (
                        <button key={i} onClick={() => handleLedClick(i)} className="w-full aspect-square rounded" style={{ backgroundColor: color }} aria-label={`led ${i}`}/>
                    ))}
                </div>
            </ControlCard>
             <ControlCard title="Color Palette">
                <div className="flex flex-wrap gap-2 items-center">
                    {PRESET_COLORS.map(color => (
                        <button 
                            key={color} 
                            onClick={() => { setActiveColor(color); setIsErasing(false); }}
                            className={`w-8 h-8 rounded-full transition-transform transform hover:scale-110 ${activeColor === color && !isErasing ? 'ring-2 ring-offset-2 ring-offset-night-light ring-snow-white' : ''}`}
                            style={{ backgroundColor: color }}
                            aria-label={`select color ${color}`}
                        />
                    ))}
                    <button
                        onClick={() => setIsErasing(true)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center bg-slate-600 transition-transform transform hover:scale-110 ${isErasing ? 'ring-2 ring-offset-2 ring-offset-night-light ring-snow-white' : ''}`}
                        aria-label="use eraser"
                    >
                        <EraserIcon className="w-5 h-5 text-snow-white" />
                    </button>
                </div>
            </ControlCard>
        </div>
        <div className="space-y-4">
            <ControlCard title="Live Preview">
                <LedPreview pattern={editedPattern} />
            </ControlCard>
            <ControlCard title="Frame Controls">
                <div className="space-y-3">
                    <div>
                        <label htmlFor="frame-duration" className="block text-sm font-medium text-gray-300 mb-1">Frame Duration (ms)</label>
                        <input
                            id="frame-duration"
                            type="number"
                            value={editedPattern.frames[activeFrameIndex]?.duration || 100}
                            onChange={(e) => handleFramePropChange('duration', parseInt(e.target.value, 10))}
                            className="w-full bg-slate-700 border border-slate-600 text-snow-white rounded-md px-3 py-2 focus:ring-2 focus:ring-christmas-gold focus:outline-none"
                        />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        <button onClick={addFrame} className="p-2 text-sm bg-slate-600 rounded-md hover:bg-slate-500">Add</button>
                        <button onClick={duplicateFrame} className="p-2 text-sm bg-slate-600 rounded-md hover:bg-slate-500">Dupe</button>
                        <button onClick={deleteFrame} className="p-2 text-sm bg-christmas-red rounded-md hover:bg-red-500">Delete</button>
                    </div>
                </div>
            </ControlCard>
             <div className="flex justify-end gap-3 pt-2">
                <button onClick={onCancel} className="px-6 py-2 rounded-md text-snow-white bg-slate-600 hover:bg-slate-500 transition-colors font-semibold">Cancel</button>
                <button onClick={() => onSave(editedPattern)} className="px-6 py-2 rounded-md text-night-dark bg-christmas-gold hover:bg-yellow-400 transition-colors font-semibold">Save</button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default LedPatternEditor;