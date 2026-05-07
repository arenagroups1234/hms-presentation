import apiClient from '@/api/client';

export interface SalaryStructure {
  id?: string;
  staff: string;
  basic_salary: number;
  allowances: number;
  deductions: number;
  effective_from: string;
}

export const getSalaryStructures = async (params?: any): Promise<SalaryStructure[]> => {
  const response = await apiClient.get('/restaurant-admin/salary-structures/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createSalaryStructure = async (data: Partial<SalaryStructure>): Promise<SalaryStructure> => {
  const response = await apiClient.post('/restaurant-admin/salary-structures/', data);
  return response.data;
};

export const getSalaryStructureById = async (id: string): Promise<SalaryStructure> => {
  const response = await apiClient.get(`/restaurant-admin/salary-structures/${id}/`);
  return response.data;
};

export const updateSalaryStructure = async (id: string, data: Partial<SalaryStructure>): Promise<SalaryStructure> => {
  const response = await apiClient.put(`/restaurant-admin/salary-structures/${id}/`, data);
  return response.data;
};

export const partialUpdateSalaryStructure = async (id: string, data: Partial<SalaryStructure>): Promise<SalaryStructure> => {
  const response = await apiClient.patch(`/restaurant-admin/salary-structures/${id}/`, data);
  return response.data;
};

export const deleteSalaryStructure = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant-admin/salary-structures/${id}/`);
};
