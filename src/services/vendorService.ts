import { Vendor } from '@/types';
import { getMockDb, saveMockDb, uid } from '@/data/mockDb';

export const getVendors = async (): Promise<Vendor[]> => {
  const db = getMockDb();
  return [...db.vendors];
};

export const getVendorById = async (id: string): Promise<Vendor> => {
  const db = getMockDb();
  return db.vendors.find((v) => v.id === id) || db.vendors[0];
};

export const createVendor = async (data: Partial<Vendor>): Promise<Vendor> => {
  const db = getMockDb();
  const newVendor: Vendor = {
    id: uid('vendor'),
    name: data.name || 'New Vendor',
    category: data.category || 'Supplies',
    contactPerson: data.contactPerson || '',
    phone: data.phone || '',
    email: data.email || '',
    address: data.address || '',
    rating: data.rating ?? 5,
    status: data.status || 'active',
    hotelId: data.hotelId || 'hotel-1',
  };
  db.vendors.unshift(newVendor);
  saveMockDb(db);
  return newVendor;
};

export const updateVendor = async (id: string, data: Partial<Vendor>): Promise<Vendor> => {
  const db = getMockDb();
  const idx = db.vendors.findIndex((v) => v.id === id);
  if (idx !== -1) {
    db.vendors[idx] = { ...db.vendors[idx], ...data, id };
    saveMockDb(db);
    return db.vendors[idx];
  }
  return { ...db.vendors[0], ...data, id };
};

export const deleteVendor = async (id: string): Promise<void> => {
  const db = getMockDb();
  db.vendors = db.vendors.filter((v) => v.id !== id);
  saveMockDb(db);
};
