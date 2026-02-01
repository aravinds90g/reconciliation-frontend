import api from './api';
import { UploadJob, PaginatedResponse, ApiResponse } from '@/types';

export const uploadService = {
  uploadFile: async (file: File, columnMapping?: Record<string, string>) => {
    const formData = new FormData();
    formData.append('file', file);
    if (columnMapping) {
      formData.append('columnMapping', JSON.stringify(columnMapping));
    }
    
    console.log('[Upload Service Debug] Sending POST to /upload');
    const response = await api.post<ApiResponse<any>>('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('[Upload Service Debug] Response received from /upload:', response);
    return response.data;
  },

  previewFile: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post<ApiResponse<any>>('/upload/preview', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getUploadJobs: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<UploadJob>>>('/upload/jobs', { params });
    return response.data;
  },

  getUploadJob: async (id: string) => {
    const response = await api.get<ApiResponse<{ uploadJob: UploadJob }>>(`/upload/jobs/${id}`);
    return response.data;
  },

  updateColumnMapping: async (id: string, columnMapping: Record<string, string>) => {
    const response = await api.put<ApiResponse<any>>(`/upload/jobs/${id}/mapping`, { columnMapping });
    return response.data;
  },
};
