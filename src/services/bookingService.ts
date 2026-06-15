import { Booking } from '@/types';
import { mockBookings } from '@/data/mockData';

export const getBookings = async (params?: any): Promise<Booking[]> => {
  console.log('Fetching mock bookings', params);
  return Promise.resolve(mockBookings);
};

export const createBooking = async (data: Partial<Booking>): Promise<Booking> => {
  const newBooking = {
    ...mockBookings[0],
    ...data,
    id: `book-${Math.random().toString(36).substr(2, 9)}`,
  };
  return Promise.resolve(newBooking as Booking);
};

export const getBookingById = async (id: string): Promise<Booking> => {
  const b = mockBookings.find(b => b.id === id) || mockBookings[0];
  return Promise.resolve(b);
};

export const updateBooking = async (id: string, data: Partial<Booking>): Promise<Booking> => {
  const b = mockBookings.find(b => b.id === id) || mockBookings[0];
  return Promise.resolve({ ...b, ...data });
};

export const partialUpdateBooking = async (id: string, data: Partial<Booking>): Promise<Booking> => {
  const b = mockBookings.find(b => b.id === id) || mockBookings[0];
  return Promise.resolve({ ...b, ...data });
};

export const deleteBooking = async (id: string): Promise<void> => {
  console.log('Deleting mock booking', id);
  return Promise.resolve();
};

export const bookingCheckIn = async (id: string): Promise<Booking> => {
  const b = mockBookings.find(b => b.id === id) || mockBookings[0];
  return Promise.resolve({ ...b, status: 'checked_in' });
};

export const bookingCheckOut = async (id: string): Promise<Booking> => {
  const b = mockBookings.find(b => b.id === id) || mockBookings[0];
  return Promise.resolve({ ...b, status: 'checked_out' });
};
