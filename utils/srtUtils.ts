
import { Caption } from '../types';

/**
 * Formats seconds into SRT timestamp format: HH:MM:SS,mmm
 */
export const formatSrtTime = (seconds: number): string => {
  const date = new Date(0);
  date.setSeconds(seconds);
  const milliseconds = Math.floor((seconds % 1) * 1000);
  const timeStr = date.toISOString().substr(11, 8);
  return `${timeStr},${milliseconds.toString().padStart(3, '0')}`;
};

/**
 * Generates an SRT string from an array of Caption objects
 */
export const generateSrt = (captions: Caption[]): string => {
  return captions
    .sort((a, b) => a.startTime - b.startTime)
    .map((caption, index) => {
      const start = formatSrtTime(caption.startTime);
      const end = formatSrtTime(caption.endTime);
      return `${index + 1}\n${start} --> ${end}\n${caption.text}\n`;
    })
    .join('\n');
};

/**
 * Simple helper to format seconds into readable MM:SS
 */
export const formatDisplayTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};
