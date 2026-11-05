import { apiClient } from './apiClient';
import type { CreateUserPayload, ImportUsersResponse, UpdateUserPayload, UserItem, UserQueryFilter, UsersListResponse } from './types';

export const userService = {
  getUsers: (filter?: UserQueryFilter) => apiClient.get<unknown, UsersListResponse>('/users', { params: filter }),
  createUser: (payload: CreateUserPayload) => apiClient.post<unknown, UserItem>('/users', payload),
  importUsers: (users: CreateUserPayload[]) => apiClient.post<unknown, ImportUsersResponse>('/users/import', { users }),
  getUserById: (id: number) => apiClient.get<unknown, UserItem>(`/users/${id}`),
  updateUser: (id: number, payload: UpdateUserPayload) => apiClient.patch<unknown, UserItem>(`/users/${id}`, payload),
};
