import { Attendance } from '@/types';
import { getMockDb, saveMockDb, uid } from '@/data/mockDb';

export const getAttendance = async (): Promise<Attendance[]> => {
  const db = getMockDb();
  return [...db.attendance];
};

export const markAttendance = async (data: Partial<Attendance>): Promise<Attendance> => {
  const db = getMockDb();
  const created: Attendance = {
    staffId: data.staffId || 'EMP-001',
    staffName: data.staffName || 'Staff Member',
    date: data.date || new Date().toISOString().split('T')[0],
    status: data.status || 'present',
    hotelId: data.hotelId || 'hotel-1',
    ...data,
    id: uid('att'),
  } as Attendance;
  db.attendance.unshift(created);
  saveMockDb(db);
  return created;
};

export const updateAttendance = async (id: string, data: Partial<Attendance>): Promise<Attendance> => {
  const db = getMockDb();
  const idx = db.attendance.findIndex((a) => a.id === id);
  if (idx !== -1) {
    db.attendance[idx] = { ...db.attendance[idx], ...data, id };
    saveMockDb(db);
    return db.attendance[idx];
  }
  return { ...data, id } as Attendance;
};
