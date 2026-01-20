
import React, { useRef, useEffect } from 'react';
import { Caption } from '../types';

interface CaptionItemProps {
  caption: Caption;
  isActive: boolean;
  onUpdate: (id: string, updates: Partial<Caption>) => void;
  onRemove: (id: string) => void;
  onSeek: (time: number) => void;
}

const CaptionItem: React.FC<CaptionItemProps> = ({ caption, isActive, onUpdate, onRemove, onSeek }) => {
  const itemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive && itemRef.current) {
      itemRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isActive]);

  return (
    <div 
      ref={itemRef}
      onClick={() => onSeek(caption.startTime)}
      className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer group relative overflow-hidden ${
        isActive 
          ? 'bg-indigo-600/20 border-indigo-500 shadow-xl ring-1 ring-indigo-500/50' 
          : 'bg-slate-800/30 border-white/5 hover:border-slate-500 hover:bg-slate-800/60'
      }`}
    >
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center space-x-1.5" onClick={(e) => e.stopPropagation()}>
          <div className="flex flex-col">
            <label className="text-[8px] uppercase tracking-tighter text-slate-500 font-bold mb-0.5 ml-1">Start</label>
            <input 
              type="number"
              step="0.001"
              value={caption.startTime}
              onChange={(e) => onUpdate(caption.id, { startTime: parseFloat(e.target.value) || 0 })}
              className="w-20 bg-slate-950 border border-slate-800 text-[11px] font-mono rounded-lg py-1 px-2 text-indigo-400 focus:border-indigo-500 focus:outline-none transition-colors"
            />
          </div>
          <div className="pt-3 px-1 text-slate-700">
            <i className="fa-solid fa-chevron-right text-[8px]"></i>
          </div>
          <div className="flex flex-col">
            <label className="text-[8px] uppercase tracking-tighter text-slate-500 font-bold mb-0.5 ml-1">End</label>
            <input 
              type="number"
              step="0.001"
              value={caption.endTime}
              onChange={(e) => onUpdate(caption.id, { endTime: parseFloat(e.target.value) || 0 })}
              className="w-20 bg-slate-950 border border-slate-800 text-[11px] font-mono rounded-lg py-1 px-2 text-slate-400 focus:border-indigo-500 focus:outline-none transition-colors"
            />
          </div>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onRemove(caption.id); }}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 hover:text-red-400 hover:bg-red-400/10 transition-all opacity-0 group-hover:opacity-100"
        >
          <i className="fa-solid fa-trash text-[10px]"></i>
        </button>
      </div>
      
      <textarea
        value={caption.text}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => onUpdate(caption.id, { text: e.target.value })}
        rows={2}
        placeholder="Type text..."
        className="w-full bg-slate-900/40 border border-white/5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-sm text-slate-100 resize-none p-3 transition-all placeholder:text-slate-700"
      />

      {isActive && (
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-indigo-500 shadow-[2px_0_10px_rgba(99,102,241,0.5)]"></div>
      )}
    </div>
  );
};

export default CaptionItem;
