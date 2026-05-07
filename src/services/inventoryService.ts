import apiClient from '@/api/client';

export interface InventoryItem {
  id?: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  min_stock_level: number;
  current_stock_level: number;
  hotel?: string;
}

export const getInventory = async (params?: any): Promise<InventoryItem[]> => {
  const response = await apiClient.get('/hotel-admin/inventory/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createInventoryItem = async (data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const response = await apiClient.post('/hotel-admin/inventory/', data);
  return response.data;
};

export const getInventoryItemById = async (id: string): Promise<InventoryItem> => {
  const response = await apiClient.get(`/hotel-admin/inventory/${id}/`);
  return response.data;
};

export const updateInventoryItem = async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const response = await apiClient.put(`/hotel-admin/inventory/${id}/`, data);
  return response.data;
};

export const partialUpdateInventoryItem = async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const response = await apiClient.patch(`/hotel-admin/inventory/${id}/`, data);
  return response.data;
};

export const deleteInventoryItem = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/inventory/${id}/`);
};
