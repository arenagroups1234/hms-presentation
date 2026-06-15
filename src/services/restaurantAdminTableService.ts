import { RestaurantTable, Reservation } from '@/types';
import { mockTables, mockReservations } from '@/data/mockData';

// Tables
export const getTables = async (): Promise<RestaurantTable[]> => {
  return Promise.resolve(mockTables);
};

export const createTable = async (data: Partial<RestaurantTable>): Promise<RestaurantTable> => {
  const newTable = { 
    ...mockTables[0], 
    ...data, 
    id: `table-${Math.random().toString(36).substr(2, 9)}`,
    status: data.status || 'available'
  };
  return Promise.resolve(newTable as RestaurantTable);
};

export const updateTable = async (id: string, data: Partial<RestaurantTable>): Promise<RestaurantTable> => {
  const table = mockTables.find(t => t.id === id) || mockTables[0];
  return Promise.resolve({ ...table, ...data });
};

export const deleteTable = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const updateTableStatus = async (id: string, status: RestaurantTable['status']): Promise<RestaurantTable> => {
  const table = mockTables.find(t => t.id === id) || mockTables[0];
  return Promise.resolve({ ...table, status });
};

// Reservations
export const getTableReservations = async (): Promise<Reservation[]> => {
  return Promise.resolve(mockReservations);
};

export const createReservation = async (data: Partial<Reservation>): Promise<Reservation> => {
  const newRes = { ...mockReservations[0], ...data, id: `res-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newRes as Reservation);
};

export const updateReservation = async (id: string, data: Partial<Reservation>): Promise<Reservation> => {
  const res = mockReservations.find(r => r.id === id) || mockReservations[0];
  return Promise.resolve({ ...res, ...data });
};

export const cancelReservation = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const checkInReservation = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const deleteReservation = async (id: string): Promise<void> => {
  return Promise.resolve();
};
