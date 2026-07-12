import { Booking } from '@/types';
import apiClient from '@/api/client';

// Backend → Frontend field mapping
const mapBooking = (b: any): Booking => ({
  id: b.id,
  guestId: b.guest,
  guestName: b.guest_details?.name ?? 'Unknown',
  roomId: b.room,
  roomNumber: b.room_details?.room_number ?? '—',
  roomTypeName: b.room_details?.room_type_details?.name ?? 'Standard Room',
  checkIn: b.check_in_date,
  checkOut: b.check_out_date,
  checkInTime: b.check_in_time,
  checkOutTime: b.check_out_time,
  status: (() => {
    const map: Record<string, Booking['status']> = {
      Draft: 'pending', Confirmed: 'confirmed',
      CheckedIn: 'checked_in', CheckedOut: 'checked_out', Cancelled: 'cancelled',
    };
    return map[b.status] ?? 'pending';
  })(),
  paymentStatus: (() => {
    const map: Record<string, Booking['paymentStatus']> = {
      Unpaid: 'pending', Paid: 'paid', PartiallyPaid: 'partial',
    };
    return map[b.payment_status] ?? 'pending';
  })(),
  totalAmount: parseFloat(b.total_amount) || 0,
  paidAmount: parseFloat(b.paid_amount) || 0,
  adults: b.adults ?? 1,
  children: b.children ?? 0,
  specialRequests: b.special_requests ?? '',
  hotelId: b.hotel,
  createdAt: b.created_at ?? '',
});

export const getBookings = async (params?: any): Promise<Booking[]> => {
  const response = await apiClient.get('/pms/bookings/', { params });
  const data = Array.isArray(response.data) ? response.data : response.data?.results ?? [];
  return data.map(mapBooking);
};

export const createBooking = async (payload: {
  guest: string;
  room: string;
  check_in_date: string;
  check_out_date: string;
  check_in_time?: string;
  check_out_time?: string;
  status?: string;
  payment_status?: string;
  total_amount: number;
  paid_amount?: number;
  adults?: number;
  children?: number;
  special_requests?: string;
}): Promise<Booking> => {
  const response = await apiClient.post('/pms/bookings/', payload);
  return mapBooking(response.data);
};

export const getBookingById = async (id: string): Promise<Booking> => {
  const response = await apiClient.get(`/pms/bookings/${id}/`);
  return mapBooking(response.data);
};

export const updateBooking = async (id: string, data: any): Promise<Booking> => {
  const response = await apiClient.put(`/pms/bookings/${id}/`, data);
  return mapBooking(response.data);
};

export const partialUpdateBooking = async (id: string, data: any): Promise<Booking> => {
  const response = await apiClient.patch(`/pms/bookings/${id}/`, data);
  return mapBooking(response.data);
};

export const deleteBooking = async (id: string): Promise<void> => {
  await apiClient.delete(`/pms/bookings/${id}/`);
};
