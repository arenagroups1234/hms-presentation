import apiClient from '@/api/client';

export interface User {
  id?: string;
  email: string;
  name: string;
  mobile: string;
  password?: string;
  is_active?: boolean;
}

export const getUsers = async (): Promise<User[]> => {
  const response = await apiClient.get('/accounts/users/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createUser = async (data: Partial<User>): Promise<User> => {
  const response = await apiClient.post('/accounts/users/', data);
  return response.data;
};

export const updateUser = async (id: string, data: Partial<User>): Promise<User> => {
  const response = await apiClient.put(`/accounts/users/${id}/`, data);
  return response.data;
};

export const deleteUser = async (id: string): Promise<void> => {
  await apiClient.delete(`/accounts/users/${id}/`);
};
