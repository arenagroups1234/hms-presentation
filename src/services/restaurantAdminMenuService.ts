import { MenuItem } from '@/types';
import { mockMenuItems } from '@/data/mockData';

export const getMenuItems = async (): Promise<MenuItem[]> => {
  return Promise.resolve(mockMenuItems);
};

export const getMenuCategories = async (): Promise<string[]> => {
  const categories = Array.from(new Set(mockMenuItems.map(item => item.category)));
  return Promise.resolve(categories);
};

export const createMenuItem = async (data: Partial<MenuItem>): Promise<MenuItem> => {
  const newItem = { 
    ...mockMenuItems[0], 
    ...data, 
    id: `menu-${Math.random().toString(36).substr(2, 9)}`,
    popularity: 0,
    available: data.available ?? true
  };
  return Promise.resolve(newItem as MenuItem);
};

export const updateMenuItem = async (id: string, data: Partial<MenuItem>): Promise<MenuItem> => {
  const item = mockMenuItems.find(m => m.id === id) || mockMenuItems[0];
  return Promise.resolve({ ...item, ...data });
};

export const deleteMenuItem = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const toggleMenuItemAvailability = async (id: string): Promise<MenuItem> => {
  const item = mockMenuItems.find(m => m.id === id) || mockMenuItems[0];
  return Promise.resolve({ ...item, available: !item.available });
};
