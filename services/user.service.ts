import api from './api';
import { User, ApiResponse, PaginatedResponse } from '@/types';

export const userService = {
  getUsers: async (params?: {
    page?: number;
    limit?: number;
    role?: string;
    search?: string;
  }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<User>>>('/users', { params });
    return response.data;
  },

  updateUser: async (id: string, data: { role?: string; isActive?: boolean }) => {
    const response = await api.put<ApiResponse<{ user: User }>>(`/users/${id}`, data);
    return response.data;
  },
};
