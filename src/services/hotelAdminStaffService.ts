import { Staff } from '@/types';
import { mockStaff } from '@/data/mockData';

export const getStaff = async (): Promise<Staff[]> => {
  return Promise.resolve(mockStaff);
};

export const createStaff = async (data: Partial<Staff>): Promise<Staff> => {
  const newStaff = { ...mockStaff[0], ...data, id: `staff-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newStaff as Staff);
};

export const updateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  const staff = mockStaff.find(s => s.id === id) || mockStaff[0];
  return Promise.resolve({ ...staff, ...data });
};

export const deleteStaff = async (id: string): Promise<void> => {
  return Promise.resolve();
};
