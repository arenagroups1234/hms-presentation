import apiClient from '@/api/client';

export interface AttendanceRecord {
  id?: string;
  staff: string;
  date: string;
  check_in?: string;
  check_out?: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'ON_LEAVE';
  hotel?: string;
}

export const getAttendance = async (params?: any): Promise<AttendanceRecord[]> => {
  const response = await apiClient.get('/hotel-admin/attendance/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createAttendance = async (data: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
  const response = await apiClient.post('/hotel-admin/attendance/', data);
  return response.data;
};

export const getAttendanceById = async (id: string): Promise<AttendanceRecord> => {
  const response = await apiClient.get(`/hotel-admin/attendance/${id}/`);
  return response.data;
};

export const updateAttendance = async (id: string, data: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
  const response = await apiClient.put(`/hotel-admin/attendance/${id}/`, data);
  return response.data;
};

export const partialUpdateAttendance = async (id: string, data: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
  const response = await apiClient.patch(`/hotel-admin/attendance/${id}/`, data);
  return response.data;
};

export const deleteAttendance = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/attendance/${id}/`);
};

export const checkIn = async (id: string): Promise<AttendanceRecord> => {
  const response = await apiClient.post(`/hotel-admin/attendance/${id}/check_in/`);
  return response.data;
};

export const checkOut = async (id: string): Promise<AttendanceRecord> => {
  const response = await apiClient.post(`/hotel-admin/attendance/${id}/check_out/`);
  return response.data;
};
