import { mockSalaryStructures } from '@/data/mockData';

export interface SalaryStructure {
  id?: string;
  staff: string;
  basic_salary: number;
  allowances: number;
  deductions: number;
  effective_from: string;
}

const mapMockSalary = (s: any): SalaryStructure => ({
  id: s.id,
  staff: s.staff,
  basic_salary: s.basic_salary,
  allowances: s.house_rent_allowance + s.conveyance_allowance + s.medical_allowance + s.other_allowances,
  deductions: s.provident_fund + s.professional_tax + s.other_deductions,
  effective_from: '2024-01-01',
});

export const getSalaryStructures = async (params?: any): Promise<SalaryStructure[]> => {
  return Promise.resolve(mockSalaryStructures.map(mapMockSalary));
};

export const createSalaryStructure = async (data: Partial<SalaryStructure>): Promise<SalaryStructure> => {
  const newSalary = { ...mapMockSalary(mockSalaryStructures[0]), ...data, id: `sal-${Date.now()}` };
  return Promise.resolve(newSalary);
};

export const getSalaryStructureById = async (id: string): Promise<SalaryStructure> => {
  const s = mockSalaryStructures.find(item => item.id === id) || mockSalaryStructures[0];
  return Promise.resolve(mapMockSalary(s));
};

export const updateSalaryStructure = async (id: string, data: Partial<SalaryStructure>): Promise<SalaryStructure> => {
  const s = mockSalaryStructures.find(item => item.id === id) || mockSalaryStructures[0];
  return Promise.resolve({ ...mapMockSalary(s), ...data });
};

export const partialUpdateSalaryStructure = async (id: string, data: Partial<SalaryStructure>): Promise<SalaryStructure> => {
  const s = mockSalaryStructures.find(item => item.id === id) || mockSalaryStructures[0];
  return Promise.resolve({ ...mapMockSalary(s), ...data });
};

export const deleteSalaryStructure = async (id: string): Promise<void> => {
  return Promise.resolve();
};
