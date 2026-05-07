import apiClient from '@/api/client';

export interface Staff {
  id?: string;
  user: any;
  role: string;
  designation: string;
  joining_date: string;
  salary?: number;
  status: 'ACTIVE' | 'INACTIVE' | 'TERMINATED';
}

export const getStaff = async (params?: any): Promise<Staff[]> => {
  const response = await apiClient.get('/hotel-admin/staff/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createStaff = async (data: Partial<Staff>): Promise<Staff> => {
  const response = await apiClient.post('/hotel-admin/staff/', data);
  return response.data;
};

export const getStaffById = async (id: string): Promise<Staff> => {
  const response = await apiClient.get(`/hotel-admin/staff/${id}/`);
  return response.data;
};

export const updateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  const response = await apiClient.put(`/hotel-admin/staff/${id}/`, data);
  return response.data;
};

export const partialUpdateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  const response = await apiClient.patch(`/hotel-admin/staff/${id}/`, data);
  return response.data;
};

export const deleteStaff = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/staff/${id}/`);
};
