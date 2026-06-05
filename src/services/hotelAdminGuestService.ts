import apiClient from '@/api/client';

export interface Guest {
  id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  id_type: 'aadhaar' | 'passport' | 'driving_license';
  id_number: string;
  address: string;
  is_deleted?: boolean;
}

export const getGuests = async (params?: any): Promise<Guest[]> => {
  const response = await apiClient.get('/hotel-admin/guests/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createGuest = async (data: Partial<Guest>): Promise<Guest> => {
  const response = await apiClient.post('/hotel-admin/guests/', data);
  return response.data;
};

export const getGuestById = async (id: string): Promise<Guest> => {
  const response = await apiClient.get(`/hotel-admin/guests/${id}/`);
  return response.data;
};

export const updateGuest = async (id: string, data: Partial<Guest>): Promise<Guest> => {
  const response = await apiClient.put(`/hotel-admin/guests/${id}/`, data);
  return response.data;
};

export const partialUpdateGuest = async (id: string, data: Partial<Guest>): Promise<Guest> => {
  const response = await apiClient.patch(`/hotel-admin/guests/${id}/`, data);
  return response.data;
};

export const deleteGuest = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/guests/${id}/`);
};
