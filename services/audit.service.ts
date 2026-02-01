import api from './api';
import { AuditLog, PaginatedResponse, ApiResponse } from '@/types';

export const auditService = {
  getAuditLogs: async (params?: {
    page?: number;
    limit?: number;
    entity?: string;
    entityId?: string;
    action?: string;
    userId?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<AuditLog>>>('/audit/logs', { params });
    return response.data;
  },

  getRecordAuditTrail: async (recordId: string) => {
    const response = await api.get<ApiResponse<{ timeline: any[] }>>(
      `/audit/record/${recordId}/timeline`
    );
    return response.data;
  },

  getEntityAuditSummary: async (params?: {
    entity?: string;
    entityId?: string;
  }) => {
    const response = await api.get<ApiResponse<any>>('/audit/summary', { params });
    return response.data;
  },
};
