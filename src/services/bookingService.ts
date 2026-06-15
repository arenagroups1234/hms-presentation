import { mockBookings, mockGuests, mockRooms } from '@/data/mockData';

export interface Guest {
  id?: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  id_type: 'aadhaar' | 'passport' | 'driving_license';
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
  status: 'reserved' | 'checked_in' | 'checked_out' | 'cancelled';
  total_amount: number;
  remarks?: string;
  is_deleted?: boolean;
  hotel?: string;
}

export const getBookings = async (params?: any): Promise<Booking[]> => {
  return mockBookings.map(b => ({
    id: b.id,
    guest: {
      id: b.guestId,
      first_name: b.guestName.split(' ')[0],
      last_name: b.guestName.split(' ')[1] || '',
      phone: '',
      email: '',
      id_type: 'aadhaar',
      id_number: '',
      address: '',
    },
    booking_rooms: [
      {
        room: b.roomId,
        price_per_night: b.totalAmount / 2, // mock data
        nights: 2,
        total_price: b.totalAmount,
      }
    ],
    check_in_date: b.checkIn,
    check_out_date: b.checkOut,
    adults: b.adults,
    children: b.children,
    status: b.status === 'confirmed' ? 'reserved' : (b.status as any),
    total_amount: b.totalAmount,
    hotel: b.hotelId,
  }));
};

export const createBooking = async (data: Partial<Booking>): Promise<Booking> => {
  return {
    ...data,
    id: `book-${Math.random().toString(36).substr(2, 9)}`,
  } as Booking;
};

export const getBookingById = async (id: string): Promise<Booking> => {
  const b = mockBookings.find(b => b.id === id);
  if (!b) throw new Error('Booking not found');
  return {
    id: b.id,
    guest: {
      id: b.guestId,
      first_name: b.guestName.split(' ')[0],
      last_name: b.guestName.split(' ')[1] || '',
      phone: '',
      email: '',
      id_type: 'aadhaar',
      id_number: '',
      address: '',
    },
    booking_rooms: [
      {
        room: b.roomId,
        price_per_night: b.totalAmount / 2,
        nights: 2,
        total_price: b.totalAmount,
      }
    ],
    check_in_date: b.checkIn,
    check_out_date: b.checkOut,
    adults: b.adults,
    children: b.children,
    status: b.status === 'confirmed' ? 'reserved' : (b.status as any),
    total_amount: b.totalAmount,
    hotel: b.hotelId,
  };
};

export const updateBooking = async (id: string, data: Partial<Booking>): Promise<Booking> => {
  return { ...data, id } as Booking;
};

export const partialUpdateBooking = async (id: string, data: Partial<Booking>): Promise<Booking> => {
  const booking = await getBookingById(id);
  return { ...booking, ...data, id };
};

export const deleteBooking = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const bookingCheckIn = async (id: string): Promise<Booking> => {
  const booking = await getBookingById(id);
  return { ...booking, status: 'checked_in' };
};

export const bookingCheckOut = async (id: string): Promise<Booking> => {
  const booking = await getBookingById(id);
  return { ...booking, status: 'checked_out' };
};
