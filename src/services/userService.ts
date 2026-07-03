import { User } from '@/types';
import apiClient from '@/api/client';

export const getUsers = async (): Promise<User[]> => {
  const response = await apiClient.get('/accounts/manage-admins/');
  return response.data;
};

export const getUserById = async (id: string): Promise<User> => {
  const response = await apiClient.get(`/accounts/manage-admins/${id}/`);
  return response.data;
};

export const createUser = async (data: Partial<User>): Promise<User> => {
  const response = await apiClient.post('/accounts/manage-admins/', data);
  return response.data;
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await apiClient.get('/accounts/profile/');
  return response.data;
};

export const updateUser = async (id: string, data: Partial<User>): Promise<User> => {
  const response = await apiClient.patch(`/accounts/manage-admins/${id}/`, data);
  return response.data;
};

export const deleteUser = async (id: string): Promise<void> => {
  await apiClient.delete(`/accounts/manage-admins/${id}/`);
};

// Device session management
export const checkPendingLogin = async () => {
  const response = await apiClient.get('/accounts/check-pending-login/');
  return response.data;
};

export const approveDevice = async () => {
  const response = await apiClient.post('/accounts/approve-device/');
  return response.data;
};

export const denyDevice = async () => {
  const response = await apiClient.post('/accounts/deny-device/');
  return response.data;
};

export const pollLoginStatus = async (pendingToken: string, email: string) => {
  const response = await apiClient.post('/accounts/poll-login-status/', {
    pending_token: pendingToken,
    email: email,
  });
  return response.data;
};

export const logout = async (deviceId: string) => {
  const response = await apiClient.post('/accounts/logout/', {
    device_id: deviceId,
  });
  return response.data;
};
