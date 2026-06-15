import { mockPayroll } from '@/data/mockData';

export interface Payroll {
  id?: string;
  staff: string;
  month: number;
  year: number;
  basic_salary: number;
  allowances: number;
  deductions: number;
  net_salary: number;
  status: 'PENDING' | 'PAID';
}

export const getPayroll = async (params?: any): Promise<Payroll[]> => {
  return mockPayroll.map(p => ({
    id: p.id,
    staff: p.staff,
    month: p.month,
    year: p.year,
    basic_salary: p.basic_salary,
    allowances: p.total_allowances,
    deductions: p.total_deductions,
    net_salary: p.net_salary,
    status: p.status as any,
  }));
};

export const createPayroll = async (data: Partial<Payroll>): Promise<Payroll> => {
  return {
    ...data,
    id: `pay-${Math.random().toString(36).substr(2, 9)}`,
  } as Payroll;
};

export const getPayrollById = async (id: string): Promise<Payroll> => {
  const p = mockPayroll.find(p => p.id === id);
  if (!p) throw new Error('Payroll record not found');
  return {
    id: p.id,
    staff: p.staff,
    month: p.month,
    year: p.year,
    basic_salary: p.basic_salary,
    allowances: p.total_allowances,
    deductions: p.total_deductions,
    net_salary: p.net_salary,
    status: p.status as any,
  };
};

export const updatePayroll = async (id: string, data: Partial<Payroll>): Promise<Payroll> => {
  return { ...data, id } as Payroll;
};

export const partialUpdatePayroll = async (id: string, data: Partial<Payroll>): Promise<Payroll> => {
  const payroll = await getPayrollById(id);
  return { ...payroll, ...data, id };
};

export const deletePayroll = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const calculatePayroll = async (id: string): Promise<Payroll> => {
  const payroll = await getPayrollById(id);
  return payroll;
};

export const bulkGeneratePayroll = async (data: { month: number; year: number }): Promise<any> => {
  return { message: 'Payroll generated successfully' };
};
