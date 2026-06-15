import { mockAmenities } from '@/data/mockData';

export interface Amenity {
  id?: string;
  name: string;
  icon: string;
  description?: string;
  organization?: string;
}

export const getAmenities = async (params?: any): Promise<Amenity[]> => {
  return [...mockAmenities] as Amenity[];
};

export const createAmenity = async (data: any): Promise<Amenity> => {
  const newAmenity = {
    ...data,
    id: `amen-${Math.random().toString(36).substr(2, 9)}`,
  };
  return newAmenity;
};

export const getAmenityById = async (id: string): Promise<Amenity> => {
  const amenity = mockAmenities.find(a => a.id === id);
  if (!amenity) throw new Error('Amenity not found');
  return amenity as Amenity;
};

export const updateAmenity = async (id: string, data: any): Promise<Amenity> => {
  return { ...data, id };
};

export const partialUpdateAmenity = async (id: string, data: Partial<Amenity>): Promise<Amenity> => {
  const amenity = mockAmenities.find(a => a.id === id);
  return { ...amenity, ...data, id } as Amenity;
};

export const deleteAmenity = async (id: string): Promise<void> => {
  return Promise.resolve();
};
