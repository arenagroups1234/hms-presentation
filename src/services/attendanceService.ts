import { mockAttendance } from '@/data/mockData';

export interface AttendanceRecord {
  id?: string;
  staff: string;
  date: string;
  check_in?: string;
  check_out?: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'ON_LEAVE';
  hotel?: string;
}

export const getAttendance = async (params?: any): Promise<AttendanceRecord[]> => {
  // Map mockAttendance to AttendanceRecord
  return mockAttendance.map(a => ({
    id: a.id,
    staff: a.staffId,
    date: a.date,
    check_in: a.checkIn,
    check_out: a.checkOut,
    status: a.status.toUpperCase() as any,
    hotel: a.hotelId
  }));
};

export const createAttendance = async (data: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
  return {
    ...data,
    id: `att-${Math.random().toString(36).substr(2, 9)}`,
  } as AttendanceRecord;
};

export const getAttendanceById = async (id: string): Promise<AttendanceRecord> => {
  const record = mockAttendance.find(a => a.id === id);
  if (!record) throw new Error('Attendance record not found');
  return {
    id: record.id,
    staff: record.staffId,
    date: record.date,
    check_in: record.checkIn,
    check_out: record.checkOut,
    status: record.status.toUpperCase() as any,
    hotel: record.hotelId
  };
};

export const updateAttendance = async (id: string, data: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
  return { ...data, id } as AttendanceRecord;
};

export const partialUpdateAttendance = async (id: string, data: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
  const record = await getAttendanceById(id);
  return { ...record, ...data, id };
};

export const deleteAttendance = async (id: string): Promise<void> => {
  return Promise.resolve();
};

export const checkIn = async (id: string): Promise<AttendanceRecord> => {
  const record = await getAttendanceById(id);
  return { ...record, check_in: new Date().toLocaleTimeString(), status: 'PRESENT' };
};

export const checkOut = async (id: string): Promise<AttendanceRecord> => {
  const record = await getAttendanceById(id);
  return { ...record, check_out: new Date().toLocaleTimeString() };
};
