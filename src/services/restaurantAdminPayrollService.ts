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

const mapMockPayroll = (p: any): Payroll => ({
  id: p.id,
  staff: p.staff,
  month: p.month,
  year: p.year,
  basic_salary: p.basic_salary,
  allowances: p.total_allowances,
  deductions: p.total_deductions,
  net_salary: p.net_salary,
  status: p.status as any,
});

export const getPayroll = async (params?: any): Promise<Payroll[]> => {
  return Promise.resolve(mockPayroll.map(mapMockPayroll));
};

export const createPayroll = async (data: Partial<Payroll>): Promise<Payroll> => {
  const newPayroll = { ...mapMockPayroll(mockPayroll[0]), ...data, id: `pay-${Date.now()}` };
  return Promise.resolve(newPayroll);
};

export const getPayrollById = async (id: string): Promise<Payroll> => {
  const p = mockPayroll.find(item => item.id === id) || mockPayroll[0];
  return Promise.resolve(mapMockPayroll(p));
};

export const updatePayroll = async (id: string, data: Partial<Payroll>): Promise<Payroll> => {
  const p = mockPayroll.find(item => item.id === id) || mockPayroll[0];
  return Promise.resolve({ ...mapMockPayroll(p), ...data });
};

export const partialUpdatePayroll = async (id: string, data: Partial<Payroll>): Promise<Payroll> => {
  const p = mockPayroll.find(item => item.id === id) || mockPayroll[0];
  return Promise.resolve({ ...mapMockPayroll(p), ...data });
};

export const deletePayroll = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const calculatePayroll = async (id: string): Promise<Payroll> => {
  const p = mockPayroll.find(item => item.id === id) || mockPayroll[0];
  return Promise.resolve(mapMockPayroll(p));
};

export const bulkGeneratePayroll = async (data: { month: number; year: number }): Promise<any> => {
  return Promise.resolve({ message: 'Success', count: mockPayroll.length });
};
