import { getMockDb, saveMockDb, uid } from '@/data/mockDb';

export interface Restaurant {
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
}

const mapHotelToRestaurant = (h: any): Restaurant => ({
  id: h.id,
  name: h.name,
  email: h.email,
  phone_number: h.mobile || h.phone || '',
  address: h.address || '',
  city: h.city || '',
  state: h.state || h.city || '',
  country: h.country || 'India',
  pincode: h.pincode || '110001',
  code: h.code || h.id?.toUpperCase(),
  organization: 'org-1',
  is_active: h.status === 'active',
});

export const getRestaurants = async (): Promise<Restaurant[]> => {
  const db = getMockDb();
  return db.hotels.map(mapHotelToRestaurant);
};

export const getRestaurantById = async (id: string): Promise<Restaurant> => {
  const db = getMockDb();
  const hotel = db.hotels.find((h) => h.id === id) || db.hotels[0];
  return mapHotelToRestaurant(hotel);
};

export const createRestaurant = async (data: Partial<Restaurant>): Promise<Restaurant> => {
  const db = getMockDb();
  const newHotel = {
    id: uid('rest'),
    name: data.name || 'New Restaurant',
    code: data.code || `RS${Math.floor(1000 + Math.random() * 9000)}`,
    email: data.email || '',
    mobile: data.phone_number || '',
    address: data.address || '',
    city: data.city || '',
    state: data.state || '',
    country: data.country || 'India',
    pincode: data.pincode || '110001',
    status: (data.is_active === false ? 'inactive' : 'active') as 'active' | 'inactive',
    joined_date: new Date().toISOString().split('T')[0],
    created_at: new Date().toISOString(),
    mid_feature: true,
  };
  db.hotels.unshift(newHotel);
  saveMockDb(db);
  return mapHotelToRestaurant(newHotel);
};

export const updateRestaurant = async (id: string, data: Partial<Restaurant>): Promise<Restaurant> => {
  const db = getMockDb();
  const idx = db.hotels.findIndex((h) => h.id === id);
  if (idx !== -1) {
    db.hotels[idx] = {
      ...db.hotels[idx],
      name: data.name ?? db.hotels[idx].name,
      email: data.email ?? db.hotels[idx].email,
      mobile: data.phone_number ?? db.hotels[idx].mobile,
      address: data.address ?? db.hotels[idx].address,
      city: data.city ?? db.hotels[idx].city,
      state: data.state ?? db.hotels[idx].state,
      country: data.country ?? db.hotels[idx].country,
      pincode: data.pincode ?? db.hotels[idx].pincode,
      code: data.code ?? db.hotels[idx].code,
      status:
        data.is_active !== undefined
          ? data.is_active
            ? 'active'
            : 'inactive'
          : db.hotels[idx].status,
    };
    saveMockDb(db);
    return mapHotelToRestaurant(db.hotels[idx]);
  }
  return mapHotelToRestaurant({ ...db.hotels[0], ...data, id });
};

export const partialUpdateRestaurant = updateRestaurant;

export const deleteRestaurant = async (id: string): Promise<void> => {
  const db = getMockDb();
  db.hotels = db.hotels.filter((h) => h.id !== id);
  saveMockDb(db);
};
