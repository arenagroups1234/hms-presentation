import apiClient from '@/api/client';

export interface OrderItem {
  id?: string;
  menu_item: string;
  quantity: number;
  unit_price: number;
  notes?: string;
}

export interface RestaurantOrder {
  id?: string;
  table?: string;
  items: OrderItem[];
  status: 'PENDING' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';
  total_amount: number;
  customer_name?: string;
  created_at?: string;
}

export const getOrders = async (params?: any): Promise<RestaurantOrder[]> => {
  const response = await apiClient.get('/restaurant-admin/orders/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createOrder = async (data: Partial<RestaurantOrder>): Promise<RestaurantOrder> => {
  const response = await apiClient.post('/restaurant-admin/orders/', data);
  return response.data;
};

export const getOrderById = async (id: string): Promise<RestaurantOrder> => {
  const response = await apiClient.get(`/restaurant-admin/orders/${id}/`);
  return response.data;
};

export const updateOrder = async (id: string, data: Partial<RestaurantOrder>): Promise<RestaurantOrder> => {
  const response = await apiClient.put(`/restaurant-admin/orders/${id}/`, data);
  return response.data;
};

export const partialUpdateOrder = async (id: string, data: Partial<RestaurantOrder>): Promise<RestaurantOrder> => {
  const response = await apiClient.patch(`/restaurant-admin/orders/${id}/`, data);
  return response.data;
};

export const deleteOrder = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant-admin/orders/${id}/`);
};

export const updateOrderStatus = async (id: string, status: RestaurantOrder['status']): Promise<RestaurantOrder> => {
  const response = await apiClient.post(`/restaurant-admin/orders/${id}/update_status/`, { status });
  return response.data;
};
