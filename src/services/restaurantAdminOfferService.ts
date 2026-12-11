import { RestaurantOffer as BaseOffer } from '@/types';
import { getMockDb, saveMockDb, uid } from '@/data/mockDb';

export interface RestaurantOffer extends Partial<BaseOffer> {
  id: string;
  title: string;
  description: string;
  code?: string;
  type: any;
  discount_type: 'PERCENTAGE' | 'FIXED' | string;
  discount_value: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

const normaliseOffer = (o: any): RestaurantOffer => ({
  ...o,
  discountType: (o.discount_type || o.discountType || 'percentage').toLowerCase(),
  discountValue: Number(o.discount_value ?? o.discountValue ?? 0),
  startDate: o.start_date || o.startDate || '',
  endDate: o.end_date || o.endDate || '',
  isActive: o.is_active ?? o.isActive ?? true,
  discount_type: o.discount_type || (o.discountType === 'fixed' ? 'FIXED' : 'PERCENTAGE'),
  discount_value: Number(o.discount_value ?? o.discountValue ?? 0),
  start_date: o.start_date || o.startDate || '',
  end_date: o.end_date || o.endDate || '',
  is_active: o.is_active ?? o.isActive ?? true,
});

export const getOffers = async (): Promise<RestaurantOffer[]> => {
  const db = getMockDb();
  return db.restaurantOffers.map(normaliseOffer);
};

export const createOffer = async (data: Partial<RestaurantOffer>): Promise<RestaurantOffer> => {
  const db = getMockDb();
  const created = normaliseOffer({
    ...data,
    id: uid('off'),
    hotelId: 'hotel-1',
  });
  db.restaurantOffers.unshift(created);
  saveMockDb(db);
  return created;
};

export const updateOffer = async (id: string, data: Partial<RestaurantOffer>): Promise<RestaurantOffer> => {
  const db = getMockDb();
  const idx = db.restaurantOffers.findIndex((o) => o.id === id);
  if (idx !== -1) {
    db.restaurantOffers[idx] = normaliseOffer({ ...db.restaurantOffers[idx], ...data, id });
    saveMockDb(db);
    return db.restaurantOffers[idx];
  }
  return normaliseOffer({ ...data, id });
};

export const partialUpdateOffer = updateOffer;

export const deleteOffer = async (id: string): Promise<void> => {
  const db = getMockDb();
  db.restaurantOffers = db.restaurantOffers.filter((o) => o.id !== id);
  saveMockDb(db);
};

export const toggleOfferStatus = async (id: string): Promise<RestaurantOffer> => {
  const db = getMockDb();
  const idx = db.restaurantOffers.findIndex((o) => o.id === id);
  if (idx !== -1) {
    const nextActive = !(db.restaurantOffers[idx].is_active ?? db.restaurantOffers[idx].isActive ?? true);
    db.restaurantOffers[idx] = normaliseOffer({
      ...db.restaurantOffers[idx],
      is_active: nextActive,
      isActive: nextActive,
    });
    saveMockDb(db);
    return db.restaurantOffers[idx];
  }
  return normaliseOffer({ id });
};
