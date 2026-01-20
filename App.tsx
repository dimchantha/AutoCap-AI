
import React, { useState, useCallback, useRef } from 'react';
import { Caption, ProcessStatus } from './types';
import { transcribeVideo } from './services/geminiService';
import { generateSrt } from './utils/srtUtils';
import VideoPlayer from './components/VideoPlayer';
import CaptionItem from './components/CaptionItem';

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [status, setStatus] = useState<ProcessStatus>(ProcessStatus.IDLE);
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) { // Increased to 50MB
        setError("Please upload a video under 50MB.");
        return;
      }
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
      setCaptions([]);
      setStatus(ProcessStatus.READY);
      setError(null);
    }
  };

  const startTranscription = async () => {
    if (!videoFile) return;

    setStatus(ProcessStatus.TRANSCRIBING);
    setError(null);

    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
      });
      reader.readAsDataURL(videoFile);
      
      const base64 = await base64Promise;
      const results = await transcribeVideo(base64, videoFile.type);
      setCaptions(results);
      setStatus(ProcessStatus.READY);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to transcribe video. Please ensure your API key is configured correctly.");
      setStatus(ProcessStatus.ERROR);
    }
  };

  const updateCaption = (id: string, updates: Partial<Caption>) => {
    setCaptions(prev => {
      const newCaptions = prev.map(c => c.id === id ? { ...c, ...updates } : c);
      // Sort if timing changed
      if (updates.startTime !== undefined) {
        return [...newCaptions].sort((a, b) => a.startTime - b.startTime);
      }
      return newCaptions;
    });
  };

  const removeCaption = (id: string) => {
    setCaptions(prev => prev.filter(c => c.id !== id));
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      videoRef.current.play().catch(() => {}); // Play on seek
    }
  };

  const downloadSrt = () => {
    const srtContent = generateSrt(captions);
    const blob = new Blob([srtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = videoFile ? `${videoFile.name.split('.')[0]}.srt` : 'captions.srt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f1a] text-slate-100">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <i className="fa-solid fa-wand-magic-sparkles text-white"></i>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight leading-none">AutoCap AI</h1>
              <span className="text-[10px] text-blue-400 font-mono uppercase tracking-widest">Powered by Chantha</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-medium transition-all border border-slate-700 hover:border-slate-500"
            >
              <i className="fa-solid fa-cloud-arrow-up mr-2"></i>
              Import Video
            </button>
            {captions.length > 0 && (
              <button 
                onClick={downloadSrt}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-600/20"
              >
                <i className="fa-solid fa-download mr-2"></i>
                Export .SRT
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-4 gap-8 overflow-hidden">
        
        {/* Main Workspace: Video & Controls */}
        <div className="lg:col-span-3 flex flex-col space-y-6 overflow-y-auto pr-2">
          {!videoUrl ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/20 hover:bg-slate-900/40 transition-all cursor-pointer group p-12 min-h-[400px]"
            >
              <div className="w-20 h-20 bg-blue-600/10 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 transition-transform ring-1 ring-blue-500/20">
                <i className="fa-solid fa-plus text-3xl text-blue-500"></i>
              </div>
              <h3 className="text-2xl font-bold mb-3">Upload Video</h3>
              <p className="text-slate-500 text-center max-w-sm text-lg">
                Drag and drop your footage to start transcribing with high-precision AI.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <VideoPlayer 
                videoUrl={videoUrl} 
                captions={captions} 
                onTimeUpdate={setCurrentTime}
                videoRef={videoRef}
              />
              
              <div className="bg-slate-900/60 p-8 rounded-3xl border border-white/5 backdrop-blur-sm">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2">Auto-Transcription Engine</h3>
                    <p className="text-slate-400">
                      {captions.length > 0 
                        ? `Found ${captions.length} sequences. You can click any caption to jump to its time.` 
                        : "Analyze audio to generate synced timestamps automatically."}
                    </p>
                  </div>
                  
                  <div className="flex flex-col items-end gap-3">
                    <button 
                      disabled={status === ProcessStatus.TRANSCRIBING || !videoFile}
                      onClick={startTranscription}
                      className={`px-8 py-4 rounded-2xl font-bold transition-all flex items-center shadow-xl text-lg ${
                        status === ProcessStatus.TRANSCRIBING 
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:scale-[1.02] active:scale-[0.98]'
                      }`}
                    >
                      {status === ProcessStatus.TRANSCRIBING ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing Audio...
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-bolt mr-2 text-yellow-400"></i>
                          Generate Captions
                        </>
                      )}
                    </button>
                    {status === ProcessStatus.TRANSCRIBING && (
                      <p className="text-[10px] uppercase font-mono tracking-widest text-slate-500 animate-pulse">
                        Analyzing speech with sub-second precision
                      </p>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="mt-6 p-4 bg-red-900/10 border border-red-800/30 rounded-2xl flex items-center text-red-400 text-sm">
                    <i className="fa-solid fa-circle-exclamation mr-3 text-lg"></i>
                    {error}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Side Panel: Caption Timeline Editor */}
        <div className="bg-slate-900/80 backdrop-blur-md border border-white/5 rounded-3xl flex flex-col h-[calc(100vh-140px)] sticky top-24 overflow-hidden">
          <div className="p-5 border-b border-white/5 flex items-center justify-between bg-slate-800/20">
            <h2 className="font-bold text-sm tracking-wide uppercase text-slate-400 flex items-center">
              <i className="fa-solid fa-timeline mr-2 text-blue-500"></i>
              Transcript
            </h2>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-[10px] font-mono text-slate-500">LIVE SYNC</span>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {captions.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center px-8 opacity-40">
                <i className="fa-solid fa-keyboard text-5xl mb-6"></i>
                <p className="text-sm">Run AI to populate the timeline or add a manual entry to begin.</p>
              </div>
            ) : (
              captions.map((cap) => (
                <CaptionItem 
                  key={cap.id}
                  caption={cap}
                  isActive={currentTime >= cap.startTime && currentTime <= cap.endTime}
                  onUpdate={updateCaption}
                  onRemove={removeCaption}
                  onSeek={handleSeek}
                />
              ))
            )}
          </div>

          <div className="p-4 bg-slate-950/40 border-t border-white/5">
            <button 
              onClick={() => {
                const newCap = { 
                  id: `cap-${Date.now()}`, 
                  startTime: currentTime, 
                  endTime: currentTime + 2.5, 
                  text: '' 
                };
                setCaptions(prev => [...prev, newCap].sort((a, b) => a.startTime - b.startTime));
              }}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-semibold text-slate-300 border border-slate-700 transition-all hover:border-slate-500 flex items-center justify-center"
            >
              <i className="fa-solid fa-plus-circle mr-2"></i>
              Add Sequence
            </button>
          </div>
        </div>
      </main>

      {/* Invisible inputs */}
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="video/*" 
        onChange={handleFileChange} 
      />
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #475569; }
      `}</style>
    </div>
  );
};

export default App;
