import apiClient from '@/api/client';

export interface LeaveRequest {
  id?: string;
  staff: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export const getLeaves = async (params?: any): Promise<LeaveRequest[]> => {
  const response = await apiClient.get('/hotel-admin/leaves/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createLeaveRequest = async (data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  const response = await apiClient.post('/hotel-admin/leaves/', data);
  return response.data;
};

export const getLeaveById = async (id: string): Promise<LeaveRequest> => {
  const response = await apiClient.get(`/hotel-admin/leaves/${id}/`);
  return response.data;
};

export const updateLeave = async (id: string, data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  const response = await apiClient.put(`/hotel-admin/leaves/${id}/`, data);
  return response.data;
};

export const partialUpdateLeave = async (id: string, data: Partial<LeaveRequest>): Promise<LeaveRequest> => {
  const response = await apiClient.patch(`/hotel-admin/leaves/${id}/`, data);
  return response.data;
};

export const deleteLeave = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/leaves/${id}/`);
};

export const approveLeave = async (id: string): Promise<LeaveRequest> => {
  const response = await apiClient.post(`/hotel-admin/leaves/${id}/approve/`);
  return response.data;
};

export const rejectLeave = async (id: string, reason?: string): Promise<LeaveRequest> => {
  const response = await apiClient.post(`/hotel-admin/leaves/${id}/reject/`, { reason });
  return response.data;
};
