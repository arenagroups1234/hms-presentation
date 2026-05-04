import apiClient from '@/api/client';

export interface Staff {
  id?: string;
  user: any; // Can be UUID or User object
  role: any; // Can be UUID or Role object
  joining_date: string;
   
}

export interface StaffAssignment {
  staff: string;
  hotel?: string;
  restaurant?: string;
  is_primary: boolean;
  
}

export const getStaff = async (): Promise<Staff[]> => {
  const response = await apiClient.get('/staff/staff/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createStaff = async (data: Partial<Staff>): Promise<Staff> => {
  const response = await apiClient.post('/staff/staff/', data);
  return response.data;
};

export const updateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  const response = await apiClient.put(`/staff/staff/${id}/`, data);
  return response.data;
};

export const deleteStaff = async (id: string): Promise<void> => {
  await apiClient.delete(`/staff/staff/${id}/`);
};

export const getStaffAssignments = async (): Promise<StaffAssignment[]> => {
  const response = await apiClient.get('/staff/staff-assignments/');
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createStaffAssignment = async (data: StaffAssignment): Promise<StaffAssignment> => {
  const response = await apiClient.post('/staff/staff-assignments/', data);
  return response.data;
};

export const deleteStaffAssignment = async (id: string): Promise<void> => {
  await apiClient.delete(`/staff/staff-assignments/${id}/`);
};

export const onboardAdmin = async (data: {
  email: string;
  name: string;
  password?: string;
  mobile: string;
  role_code: string;
  branch_id: string;
  joining_date: string;
  address?: string;
}) => {
  const response = await apiClient.post('/staff/onboard-admin/', data);
  return response.data;
};
