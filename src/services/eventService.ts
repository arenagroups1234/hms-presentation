import { HotelEvent } from '@/types';
import { getMockDb, saveMockDb } from '@/data/mockDb';

export const getEvents = async (): Promise<HotelEvent[]> => {
  const db = getMockDb();
  return [...db.events];
};

export const createEvent = async (data: Partial<HotelEvent>): Promise<HotelEvent> => {
  const db = getMockDb();
  const newEvent: HotelEvent = {
    ...db.events[0],
    ...data,
    id: `EVT-${Math.floor(100 + Math.random() * 900)}`,
    status: 'upcoming',
    createdAt: new Date().toISOString().split('T')[0],
  };
  db.events.unshift(newEvent);
  saveMockDb(db);
  return newEvent;
};

export const deleteEvent = async (id: string): Promise<void> => {
  const db = getMockDb();
  db.events = db.events.filter((e) => e.id !== id);
  saveMockDb(db);
};
