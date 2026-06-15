import { Payroll } from '@/types';

export const mockPayroll: Payroll[] = [
  {
    id: '1',
    staffId: 'EMP-001',
    staffName: 'John Doe',
    month: 'June',
    year: 2024,
    basicSalary: 2500,
    allowances: 300,
    bonus: 200,
    overtimePay: 150,
    deductions: 100,
    tax: 250,
    netSalary: 2800,
    status: 'paid',
    paymentDate: '2024-06-01',
    paymentMethod: 'Bank Transfer',
    department: 'Front Office',
    hotelId: 'hotel-1'
  },
  {
    id: '2',
    staffId: 'EMP-002',
    staffName: 'Sarah Smith',
    month: 'June',
    year: 2024,
    basicSalary: 2000,
    allowances: 200,
    bonus: 0,
    overtimePay: 0,
    deductions: 50,
    tax: 150,
    netSalary: 2000,
    status: 'pending',
    department: 'Housekeeping',
    hotelId: 'hotel-1'
  },
  {
    id: '3',
    staffId: 'EMP-003',
    staffName: 'Mike Johnson',
    month: 'June',
    year: 2024,
    basicSalary: 4500,
    allowances: 500,
    bonus: 500,
    overtimePay: 300,
    deductions: 200,
    tax: 600,
    netSalary: 5000,
    status: 'processing',
    department: 'Kitchen',
    hotelId: 'hotel-1'
  }
];

export const getPayroll = async (): Promise<Payroll[]> => {
  return mockPayroll;
};

export const generatePayroll = async (data: any): Promise<void> => {
  return Promise.resolve();
};

export const paySalary = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const calculatePayroll = async (id: string): Promise<Payroll> => {
  return mockPayroll[0];
};

export const bulkGeneratePayroll = async (data: any): Promise<void> => {
  return Promise.resolve();
};
