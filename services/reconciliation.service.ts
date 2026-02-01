import api from './api';
import { ReconciliationResult, TransactionRecord, PaginatedResponse, ApiResponse } from '@/types';

export const reconciliationService = {
  reconcileUpload: async (uploadJobId: string) => {
    const response = await api.post<ApiResponse<{ result: ReconciliationResult }>>(
      `/reconcile/upload/${uploadJobId}`
    );
    return response.data;
  },

  getReconciliationResults: async (params?: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<ReconciliationResult>>>(
      '/reconcile/results',
      { params }
    );
    return response.data;
  },

  getReconciliationResult: async (id: string) => {
    const response = await api.get<ApiResponse<{ result: ReconciliationResult }>>(`/reconcile/results/${id}`);
    return response.data;
  },

  getComparisonView: async (
    uploadJobId: string,
    params?: {
      page?: number;
      limit?: number;
      status?: string;
    }
  ) => {
    const response = await api.get<ApiResponse<{
      data: TransactionRecord[];
      summary: Record<string, number>;
      pagination: PaginatedResponse['pagination'];
    }>>(`/reconcile/compare/${uploadJobId}`, { params });
    return response.data;
  },

  manualCorrection: async (
    recordId: string,
    data: { field: string; value: any; matchStatus?: string }
  ) => {
    const response = await api.put<ApiResponse<{ record: TransactionRecord }>>(
      `/reconcile/records/${recordId}/correction`,
      data
    );
    return response.data;
  },

  getRecordDetails: async (id: string) => {
    const response = await api.get<ApiResponse<{ record: TransactionRecord }>>(`/reconcile/records/${id}`);
    return response.data;
  },
};
