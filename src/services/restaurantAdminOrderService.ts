import { Order } from '@/types';
import apiClient from '@/api/client';

export type RestaurantOrder = Order;

export const getOrders = async (params?: any): Promise<Order[]> => {
  const response = await apiClient.get('/restaurant/orders/', { params });
  return response.data;
};

export const getOrderById = async (id: string): Promise<Order> => {
  const response = await apiClient.get(`/restaurant/orders/${id}/`);
  return response.data;
};

export const createOrder = async (data: Partial<Order>): Promise<Order> => {
  const response = await apiClient.post('/restaurant/orders/', data);
  return response.data;
};

export const updateOrder = async (id: string, data: Partial<Order>): Promise<Order> => {
  const response = await apiClient.put(`/restaurant/orders/${id}/`, data);
  return response.data;
};

export const partialUpdateOrder = async (id: string, data: Partial<Order>): Promise<Order> => {
  const response = await apiClient.patch(`/restaurant/orders/${id}/`, data);
  return response.data;
};

export const updateOrderStatus = async (id: string, status: Order['status']): Promise<Order> => {
  const response = await apiClient.patch(`/restaurant/orders/${id}/`, { status });
  return response.data;
};

export const deleteOrder = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant/orders/${id}/`);
};
