import apiClient from '@/api/client';

export interface MaintenanceTask {
  id?: string;
  room: string;
  staff?: string;
  task_type: 'CLEANING' | 'MAINTENANCE' | 'DEEP_CLEAN';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  description?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  scheduled_date: string;
  created_at?: string;
}

export const getMaintenanceTasks = async (params?: any): Promise<MaintenanceTask[]> => {
  const response = await apiClient.get('/hotel-admin/maintenance/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createMaintenanceTask = async (data: Partial<MaintenanceTask>): Promise<MaintenanceTask> => {
  const response = await apiClient.post('/hotel-admin/maintenance/', data);
  return response.data;
};

export const getMaintenanceTaskById = async (id: string): Promise<MaintenanceTask> => {
  const response = await apiClient.get(`/hotel-admin/maintenance/${id}/`);
  return response.data;
};

export const updateMaintenanceTask = async (id: string, data: Partial<MaintenanceTask>): Promise<MaintenanceTask> => {
  const response = await apiClient.put(`/hotel-admin/maintenance/${id}/`, data);
  return response.data;
};

export const partialUpdateMaintenanceTask = async (id: string, data: Partial<MaintenanceTask>): Promise<MaintenanceTask> => {
  const response = await apiClient.patch(`/hotel-admin/maintenance/${id}/`, data);
  return response.data;
};

export const deleteMaintenanceTask = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/maintenance/${id}/`);
};
