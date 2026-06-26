import { HotelEvent } from '@/types';
import { mockEvents } from '@/data/mockData';

export const getEvents = async (): Promise<HotelEvent[]> => {
  return Promise.resolve(mockEvents);
};

export const createEvent = async (data: Partial<HotelEvent>): Promise<HotelEvent> => {
  const newEvent = { 
    ...mockEvents[0], 
    ...data, 
    id: `EVT-${Math.floor(100 + Math.random() * 900)}`,
    status: 'upcoming',
    createdAt: new Date().toISOString().split('T')[0]
  };
  return Promise.resolve(newEvent as HotelEvent);
};

export const deleteEvent = async (id: string): Promise<void> => {
  return Promise.resolve();
};
