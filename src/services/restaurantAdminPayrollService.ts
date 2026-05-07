import apiClient from '@/api/client';

export interface Payroll {
  id?: string;
  staff: string;
  month: number;
  year: number;
  basic_salary: number;
  allowances: number;
  deductions: number;
  net_salary: number;
  status: 'PENDING' | 'PAID';
}

export const getPayroll = async (params?: any): Promise<Payroll[]> => {
  const response = await apiClient.get('/restaurant-admin/payroll/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createPayroll = async (data: Partial<Payroll>): Promise<Payroll> => {
  const response = await apiClient.post('/restaurant-admin/payroll/', data);
  return response.data;
};

export const getPayrollById = async (id: string): Promise<Payroll> => {
  const response = await apiClient.get(`/restaurant-admin/payroll/${id}/`);
  return response.data;
};

export const updatePayroll = async (id: string, data: Partial<Payroll>): Promise<Payroll> => {
  const response = await apiClient.put(`/restaurant-admin/payroll/${id}/`, data);
  return response.data;
};

export const partialUpdatePayroll = async (id: string, data: Partial<Payroll>): Promise<Payroll> => {
  const response = await apiClient.patch(`/restaurant-admin/payroll/${id}/`, data);
  return response.data;
};

export const deletePayroll = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant-admin/payroll/${id}/`);
};

export const calculatePayroll = async (id: string): Promise<Payroll> => {
  const response = await apiClient.post(`/restaurant-admin/payroll/${id}/calculate/`);
  return response.data;
};

export const bulkGeneratePayroll = async (data: { month: number; year: number }): Promise<any> => {
  const response = await apiClient.post('/restaurant-admin/payroll/bulk_generate/', data);
  return response.data;
};
