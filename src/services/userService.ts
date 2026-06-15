import { User } from '@/types';
import { mockHotelAdmins } from '@/data/mockData';

export const getUsers = async (): Promise<User[]> => {
  return Promise.resolve(mockHotelAdmins);
};

export const getUserById = async (id: string): Promise<User> => {
  const user = mockHotelAdmins.find(u => u.id === id) || mockHotelAdmins[0];
  return Promise.resolve(user);
};

export const createUser = async (data: Partial<User>): Promise<User> => {
  const newUser = { ...mockHotelAdmins[0], ...data, id: `user-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newUser as User);
};

export const getCurrentUser = async (): Promise<User> => {
  return Promise.resolve(mockHotelAdmins[0]);
};

export const updateUser = async (id: string, data: Partial<User>): Promise<User> => {
  const user = mockHotelAdmins.find(u => u.id === id) || mockHotelAdmins[0];
  return Promise.resolve({ ...user, ...data });
};

export const deleteUser = async (id: string): Promise<void> => {
  return Promise.resolve();
};
