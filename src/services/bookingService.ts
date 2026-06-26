import { Booking } from '@/types';
import apiClient from '@/api/client';

export const getBookings = async (params?: any): Promise<Booking[]> => {
  const response = await apiClient.get('/pms/bookings/', { params });
  return response.data;
};

export const createBooking = async (data: Partial<Booking>): Promise<Booking> => {
  const response = await apiClient.post('/pms/bookings/', data);
  return response.data;
};

export const getBookingById = async (id: string): Promise<Booking> => {
  const response = await apiClient.get(`/pms/bookings/${id}/`);
  return response.data;
};

export const updateBooking = async (id: string, data: Partial<Booking>): Promise<Booking> => {
  const response = await apiClient.put(`/pms/bookings/${id}/`, data);
  return response.data;
};

export const partialUpdateBooking = async (id: string, data: Partial<Booking>): Promise<Booking> => {
  const response = await apiClient.patch(`/pms/bookings/${id}/`, data);
  return response.data;
};

export const deleteBooking = async (id: string): Promise<void> => {
  await apiClient.delete(`/pms/bookings/${id}/`);
};

export const bookingCheckIn = async (id: string): Promise<Booking> => {
  const response = await apiClient.post(`/pms/bookings/${id}/check-in/`);
  return response.data;
};

export const bookingCheckOut = async (id: string): Promise<Booking> => {
  const response = await apiClient.post(`/pms/bookings/${id}/check-out/`);
  return response.data;
};
