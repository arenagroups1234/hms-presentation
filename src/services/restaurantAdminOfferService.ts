import { RestaurantOffer as Offer } from '@/types';
import { mockRestaurantOffers } from '@/data/mockData';

export type RestaurantOffer = Offer;

export const getOffers = async (): Promise<Offer[]> => {
  return Promise.resolve(mockRestaurantOffers);
};

export const createOffer = async (data: Partial<Offer>): Promise<Offer> => {
  const newOffer = { ...mockRestaurantOffers[0], ...data, id: `off-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newOffer as Offer);
};

export const updateOffer = async (id: string, data: Partial<Offer>): Promise<Offer> => {
  const offer = mockRestaurantOffers.find(o => o.id === id) || mockRestaurantOffers[0];
  return Promise.resolve({ ...offer, ...data });
};

export const partialUpdateOffer = async (id: string, data: Partial<Offer>): Promise<Offer> => {
  const offer = mockRestaurantOffers.find(o => o.id === id) || mockRestaurantOffers[0];
  return Promise.resolve({ ...offer, ...data });
};

export const deleteOffer = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const toggleOfferStatus = async (id: string): Promise<Offer> => {
  const offer = mockRestaurantOffers.find(o => o.id === id) || mockRestaurantOffers[0];
  return Promise.resolve({ ...offer, isActive: !offer.isActive });
};
