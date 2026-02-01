import api from './api';
import { DashboardSummary, ChartData, ApiResponse } from '@/types';

export const dashboardService = {
  getDashboardSummary: async (params?: {
    startDate?: string;
    endDate?: string;
    uploadedBy?: string;
  }) => {
    const response = await api.get<ApiResponse<DashboardSummary>>('/dashboard/summary', { params });
    return response.data;
  },

  getChartData: async (params?: { period?: string }) => {
    const response = await api.get<ApiResponse<ChartData>>('/dashboard/charts', { params });
    return response.data;
  },
};
