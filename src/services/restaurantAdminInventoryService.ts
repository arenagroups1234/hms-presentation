import apiClient from '@/api/client';

export interface InventoryItem {
  id?: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  min_stock_level: number;
  current_stock_level: number;
}

export const getInventory = async (params?: any): Promise<InventoryItem[]> => {
  const response = await apiClient.get('/restaurant-admin/inventory/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createInventoryItem = async (data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const response = await apiClient.post('/restaurant-admin/inventory/', data);
  return response.data;
};

export const getInventoryItemById = async (id: string): Promise<InventoryItem> => {
  const response = await apiClient.get(`/restaurant-admin/inventory/${id}/`);
  return response.data;
};

export const updateInventoryItem = async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const response = await apiClient.put(`/restaurant-admin/inventory/${id}/`, data);
  return response.data;
};

export const partialUpdateInventoryItem = async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
  const response = await apiClient.patch(`/restaurant-admin/inventory/${id}/`, data);
  return response.data;
};

export const deleteInventoryItem = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant-admin/inventory/${id}/`);
};
