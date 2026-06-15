import { Guest } from '@/types';
import { mockGuests } from '@/data/mockData';

export const getGuests = async (): Promise<Guest[]> => {
  return Promise.resolve(mockGuests);
};

export const getGuestById = async (id: string): Promise<Guest> => {
  const guest = mockGuests.find(g => g.id === id) || mockGuests[0];
  return Promise.resolve(guest);
};

export const createGuest = async (data: Partial<Guest>): Promise<Guest> => {
  const newGuest = { ...mockGuests[0], ...data, id: `guest-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newGuest as Guest);
};

export const updateGuest = async (id: string, data: Partial<Guest>): Promise<Guest> => {
  const guest = mockGuests.find(g => g.id === id) || mockGuests[0];
  return Promise.resolve({ ...guest, ...data });
};

export const deleteGuest = async (id: string): Promise<void> => {
  return Promise.resolve();
};
