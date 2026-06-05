 // bookingService.ts

import apiClient from '@/api/client';

export interface Guest {
  id?: string;

  first_name: string;

  last_name: string;

  phone: string;

  email: string;

  id_type:
    | 'aadhaar'
    | 'passport'
    | 'driving_license';

  id_number: string;

  address: string;

  is_deleted?: boolean;
}

export interface BookingRoom {
  id?: string;
  booking?: string;
  room: string;

  price_per_night: number;

  nights: number;

  total_price: number;

  is_deleted?: boolean;
}

export interface Booking {
  id?: string;

  guest: Guest;

  booking_rooms: BookingRoom[];

  check_in_date: string;

  check_out_date: string;

  adults: number;

  children: number;

  status:
    | 'reserved'
    | 'checked_in'
    | 'checked_out'
    | 'cancelled';

  total_amount: number;

  remarks?: string;

  is_deleted?: boolean;

  hotel?: string;
}

const getHotelId = () => {
  const hotelId =
    localStorage.getItem('active-branch-id') ||
    localStorage.getItem('hotelId');

  return hotelId &&
    hotelId !== 'null' &&
    hotelId !== 'undefined'
    ? String(hotelId)
    : undefined;
};

export const getBookings = async (
  params?: any
): Promise<Booking[]> => {
  const hotelId = getHotelId();

  const response = await apiClient.get(
    '/hotel-admin/bookings/',
    {
      params: {
        ...params,
        ...(hotelId
          ? { hotel: hotelId }
          : {}),
      },
    }
  );

  return Array.isArray(response.data)
    ? response.data
    : response.data.results || [];
};

export const createBooking = async (
  data: Partial<Booking>
): Promise<Booking> => {
  const hotelId = getHotelId();

  const payload = {
    ...data,

    ...(hotelId
      ? { hotel: hotelId }
      : {}),
  };

  const response = await apiClient.post(
    '/hotel-admin/bookings/',
    payload
  );

  return response.data;
};

export const getBookingById = async (
  id: string
): Promise<Booking> => {
  const response = await apiClient.get(
    `/hotel-admin/bookings/${id}/`
  );

  return response.data;
};

export const updateBooking = async (
  id: string,
  data: Partial<Booking>
): Promise<Booking> => {
  const hotelId = getHotelId();

  const payload = {
    ...data,

    ...(hotelId
      ? { hotel: hotelId }
      : {}),
  };

  const response = await apiClient.put(
    `/hotel-admin/bookings/${id}/`,
    payload
  );

  return response.data;
};

export const partialUpdateBooking = async (
  id: string,
  data: Partial<Booking>
): Promise<Booking> => {
  const hotelId = getHotelId();

  const payload = {
    ...data,

    ...(hotelId
      ? { hotel: hotelId }
      : {}),
  };

  const response = await apiClient.patch(
    `/hotel-admin/bookings/${id}/`,
    payload
  );

  return response.data;
};

export const deleteBooking = async (
  id: string
): Promise<void> => {
  await apiClient.delete(
    `/hotel-admin/bookings/${id}/`
  );
};

export const bookingCheckIn = async (
  id: string
): Promise<Booking> => {
  const response = await apiClient.post(
    `/hotel-admin/bookings/${id}/check_in/`
  );

  return response.data;
};

export const bookingCheckOut = async (
  id: string
): Promise<Booking> => {
  const response = await apiClient.post(
    `/hotel-admin/bookings/${id}/check_out/`
  );

  return response.data;
};