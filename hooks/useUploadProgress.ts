'use client';

import { useState, useEffect } from 'react';
import { useSocket } from './useSocket';

interface UploadProgress {
  jobId: string;
  progress: number;
  timestamp: Date;
}

export const useUploadProgress = (jobId?: string) => {
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleUploadProgress = (data: UploadProgress) => {
      if (!jobId || data.jobId === jobId) {
        setProgress(data);
      }
    };

    socket.on('upload-progress', handleUploadProgress);

    return () => {
      socket.off('upload-progress', handleUploadProgress);
    };
  }, [socket, jobId]);

  return progress;
};
