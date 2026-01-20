
export interface Caption {
  id: string;
  startTime: number; // in seconds
  endTime: number;   // in seconds
  text: string;
}

export enum ProcessStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  TRANSCRIBING = 'TRANSCRIBING',
  READY = 'READY',
  ERROR = 'ERROR'
}
