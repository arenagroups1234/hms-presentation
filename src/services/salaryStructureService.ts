import { mockSalaryStructures } from '@/data/mockData';

export const getSalaryStructures = async () => {
  return Promise.resolve(mockSalaryStructures);
};

export const getSalaryStructureByStaff = async (staffId: string) => {
  const structure = mockSalaryStructures.find(s => s.staff === staffId) || mockSalaryStructures[0];
  return Promise.resolve(structure);
};

export const createSalaryStructure = async (data: any) => {
  return Promise.resolve({ ...mockSalaryStructures[0], ...data });
};

export const updateSalaryStructure = async (id: string, data: any) => {
  return Promise.resolve({ ...mockSalaryStructures[0], ...data, id });
};
