import { Payroll } from '@/types';
import { getMockDb, saveMockDb, uid } from '@/data/mockDb';

export const getPayroll = async (): Promise<Payroll[]> => {
  const db = getMockDb();
  return [...db.payroll];
};

export const generatePayroll = async (data: any): Promise<void> => {
  const db = getMockDb();
  const created: Payroll = {
    id: uid('pay'),
    staffId: data?.staffId || `EMP-00${db.payroll.length + 1}`,
    staffName: data?.staffName || 'Hotel Staff',
    month: data?.month || 'July',
    year: Number(data?.year) || 2025,
    basicSalary: Number(data?.basicSalary) || 22000,
    allowances: Number(data?.allowances) || 2000,
    bonus: Number(data?.bonus) || 0,
    overtimePay: 0,
    deductions: Number(data?.deductions) || 500,
    tax: 1500,
    netSalary: Number(data?.netSalary) || 22000,
    status: 'pending',
    department: data?.department || 'Operations',
    hotelId: 'hotel-1',
  };
  db.payroll.unshift(created);
  saveMockDb(db);
};

export const paySalary = async (id: string): Promise<void> => {
  const db = getMockDb();
  const idx = db.payroll.findIndex((p) => p.id === id);
  if (idx !== -1) {
    db.payroll[idx].status = 'paid';
    db.payroll[idx].paymentDate = new Date().toISOString().split('T')[0];
    db.payroll[idx].paymentMethod = db.payroll[idx].paymentMethod || 'Bank Transfer';
    saveMockDb(db);
  }
};

export const calculatePayroll = async (id: string): Promise<Payroll> => {
  const db = getMockDb();
  return db.payroll.find((p) => p.id === id) || db.payroll[0];
};

export const bulkGeneratePayroll = async (data: any): Promise<void> => {
  const db = getMockDb();
  const month = data?.month || new Date().toLocaleString('en-US', { month: 'long' });
  const year = Number(data?.year) || new Date().getFullYear();
  db.staff.forEach((s: any, i: number) => {
    const exists = db.payroll.some(
      (p) => (p.staffId === s.employeeId || p.staffId === s.id) && p.month === month && p.year === year
    );
    if (!exists) {
      const basic = Number(s.salary || 20000);
      db.payroll.unshift({
        id: uid(`pay-${i}`),
        staffId: s.employeeId || s.id,
        staffName: s.name,
        month,
        year,
        basicSalary: basic,
        allowances: Math.round(basic * 0.1),
        bonus: 0,
        overtimePay: 0,
        deductions: 500,
        tax: Math.round(basic * 0.05),
        netSalary: Math.round(basic * 1.05 - 500),
        status: 'pending',
        department: s.department || 'General',
        hotelId: 'hotel-1',
      });
    }
  });
  saveMockDb(db);
};
