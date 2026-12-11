import { Staff } from '@/types';
import { getMockDb, saveMockDb } from '@/data/mockDb';

const normaliseStaff = (s: any, idx: number): Staff => ({
  ...s,
  employeeId: s.employeeId || `EMP-${String(idx + 1).padStart(3, '0')}`,
  designation: s.designation || s.role || 'Staff',
  joiningDate: s.joiningDate || s.joinDate || '2024-01-15',
  status: s.status || 'active',
  salary: Number(s.salary ?? 25000),
});

export const getStaff = async (): Promise<Staff[]> => {
  const db = getMockDb();
  return db.staff.map((s, idx) => normaliseStaff(s, idx));
};

export const createStaff = async (data: Partial<Staff>): Promise<Staff> => {
  const db = getMockDb();
  const created: Staff = {
    ...data,
    id: Math.random().toString(36).substr(2, 9),
    employeeId: `EMP-${Math.floor(100 + Math.random() * 900)}`,
    designation: data.designation || 'Staff',
    status: data.status || 'active',
    joiningDate: data.joiningDate || new Date().toISOString().split('T')[0],
    hotelId: data.hotelId || 'hotel-1',
  } as Staff;
  db.staff.unshift(created);
  saveMockDb(db);
  return created;
};

export const updateStaff = async (id: string, data: Partial<Staff>): Promise<Staff> => {
  const db = getMockDb();
  const idx = db.staff.findIndex((s) => s.id === id);
  if (idx !== -1) {
    db.staff[idx] = { ...db.staff[idx], ...data, id };
    saveMockDb(db);
    return normaliseStaff(db.staff[idx], idx);
  }
  return { ...data, id } as Staff;
};

export const deleteStaff = async (id: string): Promise<void> => {
  const db = getMockDb();
  db.staff = db.staff.filter((s) => s.id !== id);
  saveMockDb(db);
};
