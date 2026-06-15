import { mockOrganizations } from '@/data/mockData';
import { Organization, CreateOrganizationDTO, UpdateOrganizationDTO } from '@/types/organization';

export const getOrganizations = async (): Promise<Organization[]> => {
  return [...mockOrganizations] as Organization[];
};

export const getOrganizationById = async (id: string): Promise<Organization> => {
  const org = mockOrganizations.find(o => o.id === id);
  if (!org) throw new Error('Organization not found');
  return org as Organization;
};

export const createOrganization = async (data: CreateOrganizationDTO): Promise<Organization> => {
  return {
    ...data,
    id: `org-${Math.random().toString(36).substr(2, 9)}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as Organization;
};

export const updateOrganization = async (data: UpdateOrganizationDTO): Promise<Organization> => {
  const { id, ...updateData } = data;
  const org = await getOrganizationById(id);
  return { ...org, ...updateData, id, updated_at: new Date().toISOString() } as Organization;
};

export const deleteOrganization = async (id: string): Promise<void> => {
  return Promise.resolve();
};
