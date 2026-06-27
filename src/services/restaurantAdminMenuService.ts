import { MenuItem } from '@/types';
import apiClient from '@/api/client';

// Backend → Frontend mapping
const mapItem = (i: any): MenuItem => ({
  id: i.id,
  name: i.name,
  category: i.category,
  foodType: i.foodType ?? i.food_type ?? 'veg',
  price: parseFloat(i.price) || 0,
  discountPrice: i.discountPrice ?? i.discount_price ?? undefined,
  description: i.description ?? '',
  available: i.available ?? true,
  preparationTime: i.preparationTime ?? i.preparation_time ?? 15,
  image: i.image ?? '',
  spiceLevel: i.spiceLevel ?? i.spice_level ?? 'none',
  isFeatured: i.isFeatured ?? i.is_featured ?? false,
  popularity: i.popularity ?? 0,
  hotelId: i.hotelId ?? i.hotel ?? '',
});

export const getMenuItems = async (params?: any): Promise<MenuItem[]> => {
  const response = await apiClient.get('/restaurant/menu-items/', { params });
  const data = Array.isArray(response.data) ? response.data : response.data?.results ?? [];
  return data.map(mapItem);
};

export const getMenuCategories = async (): Promise<string[]> => {
  const items = await getMenuItems();
  return Array.from(new Set(items.map(item => item.category)));
};

export const createMenuItem = async (data: Partial<MenuItem>): Promise<MenuItem> => {
  const response = await apiClient.post('/restaurant/menu-items/', data);
  return mapItem(response.data);
};

export const updateMenuItem = async (id: string, data: Partial<MenuItem>): Promise<MenuItem> => {
  const response = await apiClient.put(`/restaurant/menu-items/${id}/`, data);
  return mapItem(response.data);
};

export const deleteMenuItem = async (id: string): Promise<void> => {
  await apiClient.delete(`/restaurant/menu-items/${id}/`);
};

export const toggleMenuItemAvailability = async (id: string): Promise<MenuItem> => {
  const itemResponse = await apiClient.get(`/restaurant/menu-items/${id}/`);
  const item = mapItem(itemResponse.data);
  const response = await apiClient.patch(`/restaurant/menu-items/${id}/`, { available: !item.available });
  return mapItem(response.data);
};
