import { RestaurantTable, Reservation } from '@/types';
import apiClient from '@/api/client';

// Tables
export const getTables = async (params?: any): Promise<RestaurantTable[]> => {
  const response = await apiClient.get('/restaurant/tables/', { params });
  return response.data;
};

export const createTable = async (data: Partial<RestaurantTable>): Promise<RestaurantTable> => {
  const response = await apiClient.post('/restaurant/tables/', data);
  return response.data;
};

export const updateTable = async (id: string, data: Partial<RestaurantTable>): Promise<RestaurantTable> => {
  const response = await apiClient.put(`/restaurant/tables/${id}/`, data);
  return response.data;
};

export const deleteTable = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant/tables/${id}/`);
};

export const updateTableStatus = async (id: string, status: RestaurantTable['status']): Promise<RestaurantTable> => {
  const response = await apiClient.patch(`/restaurant/tables/${id}/`, { status });
  return response.data;
};

// Reservations
export const getTableReservations = async (params?: any): Promise<Reservation[]> => {
  const response = await apiClient.get('/restaurant/reservations/', { params });
  return response.data;
};

export const createReservation = async (data: Partial<Reservation>): Promise<Reservation> => {
  const response = await apiClient.post('/restaurant/reservations/', data);
  return response.data;
};

export const updateReservation = async (id: string, data: Partial<Reservation>): Promise<Reservation> => {
  const response = await apiClient.put(`/restaurant/reservations/${id}/`, data);
  return response.data;
};

export const cancelReservation = async (id: string): Promise<void> => {
  await apiClient.patch(`/restaurant/reservations/${id}/`, { status: 'cancelled' });
};

export const checkInReservation = async (id: string): Promise<void> => {
  await apiClient.patch(`/restaurant/reservations/${id}/`, { status: 'completed' });
};

export const deleteReservation = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant/reservations/${id}/`);
};
