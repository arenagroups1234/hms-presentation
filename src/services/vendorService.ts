import { Vendor } from '@/types';
import { mockVendors } from '@/data/mockData';

export const getVendors = async (): Promise<Vendor[]> => {
  return Promise.resolve(mockVendors);
};

export const getVendorById = async (id: string): Promise<Vendor> => {
  const vendor = mockVendors.find(v => v.id === id) || mockVendors[0];
  return Promise.resolve(vendor);
};

export const createVendor = async (data: Partial<Vendor>): Promise<Vendor> => {
  const newVendor = { ...mockVendors[0], ...data, id: `vendor-${Math.random().toString(36).substr(2, 9)}` };
  return Promise.resolve(newVendor as Vendor);
};

export const updateVendor = async (id: string, data: Partial<Vendor>): Promise<Vendor> => {
  const vendor = mockVendors.find(v => v.id === id) || mockVendors[0];
  return Promise.resolve({ ...vendor, ...data });
};

export const deleteVendor = async (id: string): Promise<void> => {
  return Promise.resolve();
};
