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

  createUser: async (data: { name: string; email: string; password: string; role: string }) => {
    const response = await api.post<ApiResponse<{ user: User }>>('/users', data);
    return response.data;
  },

  updateUser: async (id: string, data: { role?: string; isActive?: boolean }) => {
    const response = await api.put<ApiResponse<{ user: User }>>(`/users/${id}`, data);
    return response.data;
  },
};
