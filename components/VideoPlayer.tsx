
import React, { useEffect, useState, useRef } from 'react';
import { Caption } from '../types';

interface VideoPlayerProps {
  videoUrl: string;
  captions: Caption[];
  onTimeUpdate: (currentTime: number) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl, captions, onTimeUpdate, videoRef }) => {
  const [activeCaption, setActiveCaption] = useState<Caption | null>(null);
  const requestRef = useRef<number>(null);

  const updateFrame = () => {
    const video = videoRef.current;
    if (video) {
      const time = video.currentTime;
      onTimeUpdate(time);

      // Find caption with 50ms 'pre-roll' buffer for better perceived sync
      const current = captions.find(
        (cap) => time >= (cap.startTime - 0.05) && time <= cap.endTime
      );
      
      setActiveCaption(current || null);
    }
    requestRef.current = requestAnimationFrame(updateFrame);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(updateFrame);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [captions]);

  return (
    <div className="relative group w-full bg-black rounded-2xl overflow-hidden shadow-2xl border border-slate-700/50 aspect-video ring-1 ring-white/5">
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-full object-contain"
        controls
        playsInline
      />
      
      {activeCaption && (
        <div className="absolute bottom-[20%] left-0 right-0 flex justify-center px-8 pointer-events-none z-10">
          <div className="bg-black/85 backdrop-blur-xl text-white text-center px-8 py-4 rounded-2xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] transform transition-all duration-75">
            <p className="text-2xl md:text-4xl font-black tracking-tight leading-tight uppercase italic break-words [word-break:break-word] [hyphens:auto] drop-shadow-lg">
              {activeCaption.text}
            </p>
          </div>
        </div>
      )}

      {!videoUrl && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0f172a] text-slate-500">
          <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mb-4 animate-pulse">
            <i className="fa-solid fa-film text-3xl"></i>
          </div>
          <p className="font-medium">Upload a video to start captioning</p>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
