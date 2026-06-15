import { Order } from '@/types';
import { mockOrders } from '@/data/mockData';

export type RestaurantOrder = Order;

export const getOrders = async (): Promise<Order[]> => {
  return Promise.resolve(mockOrders);
};

export const getOrderById = async (id: string): Promise<Order> => {
  const order = mockOrders.find(o => o.id === id) || mockOrders[0];
  return Promise.resolve(order);
};

export const createOrder = async (data: Partial<Order>): Promise<Order> => {
  const newOrder = { 
    ...mockOrders[0], 
    ...data, 
    id: `order-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString()
  };
  return Promise.resolve(newOrder as Order);
};

export const updateOrder = async (id: string, data: Partial<Order>): Promise<Order> => {
  const order = mockOrders.find(o => o.id === id) || mockOrders[0];
  return Promise.resolve({ ...order, ...data });
};

export const partialUpdateOrder = async (id: string, data: Partial<Order>): Promise<Order> => {
  const order = mockOrders.find(o => o.id === id) || mockOrders[0];
  return Promise.resolve({ ...order, ...data });
};

export const updateOrderStatus = async (id: string, status: Order['status']): Promise<Order> => {
  const order = mockOrders.find(o => o.id === id) || mockOrders[0];
  return Promise.resolve({ ...order, status });
};

export const deleteOrder = async (id: string): Promise<void> => {
  return Promise.resolve();
};
