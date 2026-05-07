import apiClient from '@/api/client';

export interface Booking {
  id?: string;
  guest?: string;
  room?: string;
  check_in_date: string;
  check_out_date: string;
  status: 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED' | 'PENDING';
  total_amount: number;
  paid_amount: number;
  payment_status: 'PAID' | 'PENDING' | 'PARTIAL';
}

export const getBookings = async (params?: any): Promise<Booking[]> => {
  const response = await apiClient.get('/hotel-admin/bookings/', { params });
  return Array.isArray(response.data) ? response.data : (response.data.results || []);
};

export const createBooking = async (data: Partial<Booking>): Promise<Booking> => {
  const response = await apiClient.post('/hotel-admin/bookings/', data);
  return response.data;
};

export const getBookingById = async (id: string): Promise<Booking> => {
  const response = await apiClient.get(`/hotel-admin/bookings/${id}/`);
  return response.data;
};

export const updateBooking = async (id: string, data: Partial<Booking>): Promise<Booking> => {
  const response = await apiClient.put(`/hotel-admin/bookings/${id}/`, data);
  return response.data;
};

export const partialUpdateBooking = async (id: string, data: Partial<Booking>): Promise<Booking> => {
  const response = await apiClient.patch(`/hotel-admin/bookings/${id}/`, data);
  return response.data;
};

export const deleteBooking = async (id: string): Promise<void> => {
  await apiClient.delete(`/hotel-admin/bookings/${id}/`);
};

export const bookingCheckIn = async (id: string): Promise<Booking> => {
  const response = await apiClient.post(`/hotel-admin/bookings/${id}/check_in/`);
  return response.data;
};

export const bookingCheckOut = async (id: string): Promise<Booking> => {
  const response = await apiClient.post(`/hotel-admin/bookings/${id}/check_out/`);
  return response.data;
};
