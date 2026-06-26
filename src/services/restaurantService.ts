import { mockHotels } from '@/data/mockData';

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

const mapMockHotelToRestaurant = (hotel: any): Restaurant => ({
  id: hotel.id,
  name: hotel.name,
  email: hotel.email,
  phone_number: hotel.phone,
  address: hotel.address,
  city: hotel.city,
  state: hotel.city, // Mock state as city
  country: hotel.country,
  pincode: '123456',
  code: hotel.id.toUpperCase(),
  organization: 'org-1',
  is_active: hotel.status === 'active',
});

export const getRestaurants = async (): Promise<Restaurant[]> => {
  return Promise.resolve(mockHotels.map(mapMockHotelToRestaurant));
};

export const getRestaurantById = async (id: string): Promise<Restaurant> => {
  const hotel = mockHotels.find(h => h.id === id) || mockHotels[0];
  return Promise.resolve(mapMockHotelToRestaurant(hotel));
};

export const createRestaurant = async (data: Partial<Restaurant>): Promise<Restaurant> => {
  const newRestaurant = { ...mapMockHotelToRestaurant(mockHotels[0]), ...data, id: `rest-${Date.now()}` };
  return Promise.resolve(newRestaurant);
};

export const updateRestaurant = async (id: string, data: Partial<Restaurant>): Promise<Restaurant> => {
  const hotel = mockHotels.find(h => h.id === id) || mockHotels[0];
  return Promise.resolve({ ...mapMockHotelToRestaurant(hotel), ...data });
};

export const partialUpdateRestaurant = async (id: string, data: Partial<Restaurant>): Promise<Restaurant> => {
  const hotel = mockHotels.find(h => h.id === id) || mockHotels[0];
  return Promise.resolve({ ...mapMockHotelToRestaurant(hotel), ...data });
};

export const deleteRestaurant = async (id: string): Promise<void> => {
  return Promise.resolve();
};
