import { mockHotels } from '@/data/mockData';

export interface Hotel {
  id?: string;
  name: string;
  email?: string;
  phone_number?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  code: string;
  organization: string;
  is_active?: boolean;
  total_rooms?: number;
}

export const getHotels = async (): Promise<Hotel[]> => {
  return mockHotels.map(h => ({
    id: h.id,
    name: h.name,
    email: h.email,
    phone_number: h.phone,
    address: h.address,
    city: h.city,
    state: '',
    country: h.country,
    pincode: '',
    code: h.id.toUpperCase(),
    organization: 'org-1',
    is_active: h.status === 'active',
    total_rooms: h.totalRooms,
  }));
};

export const getHotelById = async (id: string): Promise<Hotel> => {
  const h = mockHotels.find(h => h.id === id);
  if (!h) throw new Error('Hotel not found');
  return {
    id: h.id,
    name: h.name,
    email: h.email,
    phone_number: h.phone,
    address: h.address,
    city: h.city,
    state: '',
    country: h.country,
    pincode: '',
    code: h.id.toUpperCase(),
    organization: 'org-1',
    is_active: h.status === 'active',
    total_rooms: h.totalRooms,
  };
};

export const createHotel = async (data: Partial<Hotel>): Promise<Hotel> => {
  return {
    ...data,
    id: `hotel-${Math.random().toString(36).substr(2, 9)}`,
  } as Hotel;
};

export const updateHotel = async (id: string, data: Partial<Hotel>): Promise<Hotel> => {
  return { ...data, id } as Hotel;
};

export const partialUpdateHotel = async (id: string, data: Partial<Hotel>): Promise<Hotel> => {
  const hotel = await getHotelById(id);
  return { ...hotel, ...data, id };
};

export const deleteHotel = async (id: string): Promise<void> => {
  return Promise.resolve();
};
