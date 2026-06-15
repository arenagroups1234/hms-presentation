import { RestaurantInventoryItem } from '@/types';
import { mockRestaurantInventory } from '@/data/mockData';

export const getInventory = async (): Promise<RestaurantInventoryItem[]> => {
  return Promise.resolve(mockRestaurantInventory);
};

export const createRestaurantInventoryItem = async (data: Partial<RestaurantInventoryItem>): Promise<RestaurantInventoryItem> => {
  const newItem = { ...mockRestaurantInventory[0], ...data, id: `r-inv-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newItem as RestaurantInventoryItem);
};

export const updateRestaurantInventoryItem = async (id: string, data: Partial<RestaurantInventoryItem>): Promise<RestaurantInventoryItem> => {
  const item = mockRestaurantInventory.find(i => i.id === id) || mockRestaurantInventory[0];
  return Promise.resolve({ ...item, ...data });
};

export const deleteRestaurantInventoryItem = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const addStock = async (id: string, quantity: number, price: number): Promise<RestaurantInventoryItem> => {
  const item = mockRestaurantInventory.find(i => i.id === id) || mockRestaurantInventory[0];
  const newHistory = [...item.purchaseHistory, { date: new Date().toISOString().split('T')[0], quantity, price }];
  return Promise.resolve({ 
    ...item, 
    quantity: item.quantity + quantity,
    purchaseHistory: newHistory,
    lastRestocked: new Date().toISOString().split('T')[0]
  });
};
