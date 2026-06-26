import { Guest } from '@/types';
import apiClient from '@/api/client';

export const getGuests = async (params?: any): Promise<Guest[]> => {
  const response = await apiClient.get('/pms/guests/', { params });
  return response.data;
};

export const getGuestById = async (id: string): Promise<Guest> => {
  const response = await apiClient.get(`/pms/guests/${id}/`);
  return response.data;
};

export const createGuest = async (data: Partial<Guest>): Promise<Guest> => {
  const response = await apiClient.post('/pms/guests/', data);
  return response.data;
};

export const updateGuest = async (id: string, data: Partial<Guest>): Promise<Guest> => {
  const response = await apiClient.patch(`/pms/guests/${id}/`, data);
  return response.data;
};

export const deleteGuest = async (id: string): Promise<void> => {
  await apiClient.delete(`/pms/guests/${id}/`);
};
